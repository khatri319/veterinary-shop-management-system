const { validationResult } = require('express-validator');
const { pool } = require('../config/db');

function formatConsumerMedicine(row) {
  return {
    medicine_id: row.medicine_id,
    name: row.name,
    category: row.category,
    short_description: row.short_description,
    image_url: row.image_url,
    unit_price: row.unit_price,
    unit: row.unit,
    description: row.description,
    in_stock: Number(row.quantity) > 0,
  };
}

/**
 * GET /api/medicines?search=amoxicillin
 * Consumers receive a read-only catalog projection (no exact quantities or low-stock flags).
 */
async function listMedicines(req, res, next) {
  try {
    const search = (req.query.search || '').trim();
    const isConsumer = req.user.role === 'consumer';

    const sql = search
      ? `SELECT *, (quantity <= min_stock_level) AS is_low_stock
         FROM medicines
         WHERE name LIKE ?
         ORDER BY name ASC`
      : `SELECT *, (quantity <= min_stock_level) AS is_low_stock
         FROM medicines
         ORDER BY name ASC`;

    const params = search ? [`%${search}%`] : [];
    const [rows] = await pool.execute(sql, params);

    const medicines = isConsumer
      ? rows.map(formatConsumerMedicine)
      : rows.map((row) => ({ ...row, in_stock: Number(row.quantity) > 0 }));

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
    const [medicines] = await pool.execute(
      `SELECT *, 1 AS is_low_stock
       FROM medicines
       WHERE quantity <= min_stock_level
       ORDER BY quantity ASC, name ASC`
    );
    return res.json({ medicines });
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
      return res.status(404).json({ message: 'Medicine not found.' });
    }

    const row = rows[0];
    const medicine =
      req.user.role === 'consumer'
        ? formatConsumerMedicine(row)
        : { ...row, in_stock: Number(row.quantity) > 0 };

    return res.json({ medicine });
  } catch (err) {
    return next(err);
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
      category,
      short_description = null,
      unit_price,
      quantity = 0,
      min_stock_level = 10,
      unit = 'bottle',
      expiry_date = null,
      description = null,
    } = req.body;

    const imageUrl = req.file ? `/uploads/medicines/${req.file.filename}` : null;

    await conn.beginTransaction();

    const [result] = await conn.execute(
      `INSERT INTO medicines
       (name, category, short_description, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        category.trim(),
        short_description ? short_description.trim() : null,
        imageUrl,
        Number(unit_price),
        Number(quantity),
        Number(min_stock_level),
        unit.trim(),
        expiry_date || null,
        description ? description.trim() : null,
      ]
    );

    if (Number(quantity) > 0) {
      await conn.execute(
        `INSERT INTO stock_movements (medicine_id, user_id, movement_type, quantity_change, previous_quantity, new_quantity, reason)
         VALUES (?, ?, 'RESTOCK', ?, 0, ?, 'Initial stock added on medicine creation')`,
        [result.insertId, req.user.user_id, Number(quantity), Number(quantity)]
      );
    }

    await conn.commit();
    const [created] = await conn.execute(
      'SELECT *, (quantity <= min_stock_level) AS is_low_stock FROM medicines WHERE medicine_id = ?',
      [result.insertId]
    );

    return res.status(201).json({ message: 'Medicine added successfully.', medicine: created[0] });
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
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const [existingRows] = await pool.execute(
      'SELECT image_url FROM medicines WHERE medicine_id = ? LIMIT 1',
      [req.params.id]
    );
    if (existingRows.length === 0) {
      return res.status(404).json({ message: 'Medicine not found.' });
    }

    const {
      name,
      category,
      short_description = null,
      unit_price,
      min_stock_level = 10,
      unit = 'bottle',
      expiry_date = null,
      description = null,
    } = req.body;

    const nextImageUrl = req.file
      ? `/uploads/medicines/${req.file.filename}`
      : existingRows[0].image_url;

    await pool.execute(
      `UPDATE medicines
       SET name = ?, category = ?, short_description = ?, image_url = ?, unit_price = ?, min_stock_level = ?, unit = ?, expiry_date = ?, description = ?
       WHERE medicine_id = ?`,
      [
        name.trim(),
        category.trim(),
        short_description ? short_description.trim() : null,
        nextImageUrl,
        Number(unit_price),
        Number(min_stock_level),
        unit.trim(),
        expiry_date || null,
        description ? description.trim() : null,
        req.params.id,
      ]
    );

    const [rows] = await pool.execute(
      'SELECT *, (quantity <= min_stock_level) AS is_low_stock FROM medicines WHERE medicine_id = ?',
      [req.params.id]
    );
    return res.json({ message: 'Medicine updated successfully.', medicine: rows[0] });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/medicines/:id (Shop Owner & Shop Staff)
 */
async function deleteMedicine(req, res, next) {
  try {
    const [result] = await pool.execute('DELETE FROM medicines WHERE medicine_id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Medicine not found.' });
    }
    return res.json({ message: 'Medicine deleted successfully.' });
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({
        message: 'Cannot delete medicine with existing sales records.',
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
