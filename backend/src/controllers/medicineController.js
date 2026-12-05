const { validationResult } = require('express-validator');
const { pool } = require('../config/db');
const { normalizeAnimalGroups, PRODUCT_TYPE_LABELS } = require('../config/productCatalog');

function formatConsumerMedicine(row) {
  return {
    medicine_id: row.medicine_id,
    name: row.name,
    product_type: row.product_type || 'medicine',
    product_type_label: PRODUCT_TYPE_LABELS[row.product_type] || 'Medicine',
    category: row.category,
    brand: row.brand,
    pack_size: row.pack_size,
    food_type: row.food_type,
    short_description: row.short_description,
    image_url: row.image_url,
    unit_price: row.unit_price,
    unit: row.unit,
    description: row.description,
    suitable_for: row.suitable_for || '',
    animals: row.animals || [],
    in_stock: Number(row.quantity) > 0,
  };
}

function formatStaffMedicine(row) {
  return {
    ...row,
    suitable_for: row.suitable_for || '',
    animals: row.animals || [],
    product_type_label: PRODUCT_TYPE_LABELS[row.product_type] || row.product_type,
    in_stock: Number(row.quantity) > 0,
  };
}

async function attachAnimals(rows) {
  if (!rows.length) return rows;
  const ids = rows.map((r) => r.medicine_id);
  const placeholders = ids.map(() => '?').join(',');
  const [animalRows] = await pool.execute(
    `SELECT medicine_id, animal FROM product_animals WHERE medicine_id IN (${placeholders}) ORDER BY animal ASC`,
    ids
  );
  const map = new Map();
  for (const r of animalRows) {
    if (!map.has(r.medicine_id)) map.set(r.medicine_id, []);
    map.get(r.medicine_id).push(r.animal);
  }
  return rows.map((row) => ({ ...row, animals: map.get(row.medicine_id) || [] }));
}

function normalizeProductTypeInput(value) {
  const v = (value || '').trim();
  return v === '' ? null : v;
}

/**
 * GET /api/medicines
 * Query params: search, type/product_type, category, animal
 * Consumers receive a read-only catalog projection (no exact quantities or low-stock flags).
 */
async function listMedicines(req, res, next) {
  try {
    const search = (req.query.search || '').trim();
    const productType = normalizeProductTypeInput(req.query.product_type || req.query.type || '');
    const category = (req.query.category || '').trim();
    const animal = (req.query.animal || '').trim();
    const isConsumer = req.user.role === 'consumer';

    const where = [];
    const params = [];

    if (search) {
      where.push('m.name LIKE ?');
      params.push(`%${search}%`);
    }
    if (productType) {
      where.push('m.product_type = ?');
      params.push(productType);
    }
    if (category) {
      where.push('m.category = ?');
      params.push(category);
    }
    if (animal) {
      where.push('EXISTS (SELECT 1 FROM product_animals pa WHERE pa.medicine_id = m.medicine_id AND pa.animal = ?)');
      params.push(animal);
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const [rows] = await pool.execute(
      `SELECT m.*, (m.quantity <= m.min_stock_level) AS is_low_stock
       FROM medicines m
       ${whereSql}
       ORDER BY m.product_type ASC, m.name ASC`,
      params
    );

    const withAnimals = await attachAnimals(rows);
    const medicines = isConsumer
      ? withAnimals.map(formatConsumerMedicine)
      : withAnimals.map(formatStaffMedicine);

    return res.json({ medicines });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/medicines/low-stock (Shop Owner & Shop Staff only)
 */
async function getLowStockMedicines(_req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT *, 1 AS is_low_stock
       FROM medicines
       WHERE quantity <= min_stock_level
       ORDER BY product_type ASC, quantity ASC, name ASC`
    );
    const medicines = await attachAnimals(rows);
    return res.json({ medicines: medicines.map(formatStaffMedicine) });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/medicines/:id
 */
async function getMedicineById(req, res, next) {
  try {
    const [rows] = await pool.execute(
      'SELECT *, (quantity <= min_stock_level) AS is_low_stock FROM medicines WHERE medicine_id = ? LIMIT 1',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const [withAnimals] = await attachAnimals(rows);
    const medicine =
      req.user.role === 'consumer'
        ? formatConsumerMedicine(withAnimals)
        : formatStaffMedicine(withAnimals);

    return res.json({ medicine });
  } catch (err) {
    return next(err);
  }
}

async function replaceProductAnimals(conn, medicineId, animals) {
  await conn.execute('DELETE FROM product_animals WHERE medicine_id = ?', [medicineId]);
  const unique = [...new Set(animals)];
  for (const animal of unique) {
    await conn.execute(
      'INSERT INTO product_animals (medicine_id, animal) VALUES (?, ?)',
      [medicineId, animal]
    );
  }
}

/**
 * POST /api/medicines (Shop Owner & Shop Staff)
 */
async function createMedicine(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      conn.release();
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const {
      name,
      product_type = 'medicine',
      category,
      brand = null,
      pack_size = null,
      food_type = null,
      short_description = null,
      suitable_for = null,
      unit_price,
      quantity = 0,
      min_stock_level = 10,
      unit = 'bottle',
      expiry_date = null,
      description = null,
    } = req.body;

    const animals = normalizeAnimalGroups(req.body.animals);
    const imageUrl = req.file ? `/uploads/medicines/${req.file.filename}` : null;
    const normalizedFoodType = product_type === 'pet_food' ? (food_type || null) : null;

    await conn.beginTransaction();

    const [result] = await conn.execute(
      `INSERT INTO medicines
       (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        product_type,
        category.trim(),
        brand ? brand.trim() : null,
        pack_size ? pack_size.trim() : null,
        normalizedFoodType ? String(normalizedFoodType).trim() : null,
        short_description ? short_description.trim() : null,
        suitable_for ? String(suitable_for).trim() : null,
        imageUrl,
        Number(unit_price),
        Number(quantity),
        Number(min_stock_level),
        unit.trim(),
        expiry_date || null,
        description ? description.trim() : null,
      ]
    );

    if (animals.length > 0) {
      await replaceProductAnimals(conn, result.insertId, animals);
    }

    if (Number(quantity) > 0) {
      await conn.execute(
        `INSERT INTO stock_movements (medicine_id, user_id, movement_type, quantity_change, previous_quantity, new_quantity, reason)
         VALUES (?, ?, 'RESTOCK', ?, 0, ?, 'Initial stock added on product creation')`,
        [result.insertId, req.user.user_id, Number(quantity), Number(quantity)]
      );
    }

    await conn.commit();
    const [created] = await pool.execute(
      'SELECT *, (quantity <= min_stock_level) AS is_low_stock FROM medicines WHERE medicine_id = ?',
      [result.insertId]
    );
    const [withAnimals] = await attachAnimals(created);

    return res.status(201).json({ message: 'Product added successfully.', medicine: formatStaffMedicine(withAnimals) });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

/**
 * PUT /api/medicines/:id (Shop Owner & Shop Staff)
 */
async function updateMedicine(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      conn.release();
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const [existingRows] = await conn.execute(
      'SELECT image_url FROM medicines WHERE medicine_id = ? LIMIT 1',
      [req.params.id]
    );
    if (existingRows.length === 0) {
      conn.release();
      return res.status(404).json({ message: 'Product not found.' });
    }

    const {
      name,
      product_type = 'medicine',
      category,
      brand = null,
      pack_size = null,
      food_type = null,
      short_description = null,
      suitable_for = null,
      unit_price,
      min_stock_level = 10,
      unit = 'bottle',
      expiry_date = null,
      description = null,
    } = req.body;

    const animals = normalizeAnimalGroups(req.body.animals);
    const nextImageUrl = req.file
      ? `/uploads/medicines/${req.file.filename}`
      : existingRows[0].image_url;
    const normalizedFoodType = product_type === 'pet_food' ? (food_type || null) : null;

    await conn.beginTransaction();

    await conn.execute(
      `UPDATE medicines
       SET name = ?, product_type = ?, category = ?, brand = ?, pack_size = ?, food_type = ?, short_description = ?, suitable_for = ?, image_url = ?, unit_price = ?, min_stock_level = ?, unit = ?, expiry_date = ?, description = ?
       WHERE medicine_id = ?`,
      [
        name.trim(),
        product_type,
        category.trim(),
        brand ? brand.trim() : null,
        pack_size ? pack_size.trim() : null,
        normalizedFoodType ? String(normalizedFoodType).trim() : null,
        short_description ? short_description.trim() : null,
        suitable_for ? String(suitable_for).trim() : null,
        nextImageUrl,
        Number(unit_price),
        Number(min_stock_level),
        unit.trim(),
        expiry_date || null,
        description ? description.trim() : null,
        req.params.id,
      ]
    );

    await replaceProductAnimals(conn, Number(req.params.id), animals);

    await conn.commit();

    const [rows] = await pool.execute(
      'SELECT *, (quantity <= min_stock_level) AS is_low_stock FROM medicines WHERE medicine_id = ?',
      [req.params.id]
    );
    const [withAnimals] = await attachAnimals(rows);
    return res.json({ message: 'Product updated successfully.', medicine: formatStaffMedicine(withAnimals) });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

/**
 * DELETE /api/medicines/:id (Shop Owner & Shop Staff)
 */
async function deleteMedicine(req, res, next) {
  try {
    const [result] = await pool.execute('DELETE FROM medicines WHERE medicine_id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    return res.json({ message: 'Product deleted successfully.' });
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({
        message: 'Cannot delete product with existing sales records.',
      });
    }
    return next(err);
  }
}

module.exports = {
  listMedicines,
  getLowStockMedicines,
  getMedicineById,
  createMedicine,
  updateMedicine,
  deleteMedicine,
};
