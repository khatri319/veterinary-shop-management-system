const { validationResult } = require('express-validator');
const { pool } = require('../config/db');

/**
 * GET /api/medicines?search=amoxicillin
 */
async function listMedicines(req, res, next) {
  try {
    const search = (req.query.search || '').trim();
    const sql = search
      ? `SELECT *, (quantity <= min_stock_level) AS is_low_stock
         FROM medicines
         WHERE name LIKE ?
         ORDER BY name ASC`
      : `SELECT *, (quantity <= min_stock_level) AS is_low_stock
         FROM medicines
         ORDER BY name ASC`;

    const params = search ? [`%${search}%`] : [];
    const [medicines] = await pool.execute(sql, params);
    return res.json({ medicines });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/medicines/low-stock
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
    return res.json({ medicine: rows[0] });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/medicines (Shop Owner only)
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
      unit_price,
      quantity = 0,
      min_stock_level = 10,
      unit = 'bottle',
      expiry_date = null,
      description = null,
    } = req.body;

    await conn.beginTransaction();

    const [result] = await conn.execute(
      `INSERT INTO medicines (name, category, unit_price, quantity, min_stock_level, unit, expiry_date, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name.trim(), category.trim(), Number(unit_price), Number(quantity), Number(min_stock_level), unit.trim(), expiry_date || null, description]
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
 * PUT /api/medicines/:id (Shop Owner only)
 */
async function updateMedicine(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const { name, category, unit_price, min_stock_level, unit, expiry_date, description } = req.body;
    const [result] = await pool.execute(
      `UPDATE medicines
       SET name = ?, category = ?, unit_price = ?, min_stock_level = ?, unit = ?, expiry_date = ?, description = ?
       WHERE medicine_id = ?`,
      [name.trim(), category.trim(), Number(unit_price), Number(min_stock_level), unit.trim(), expiry_date || null, description || null, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Medicine not found.' });
    }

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
 * DELETE /api/medicines/:id (Shop Owner only)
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
