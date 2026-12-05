const { validationResult } = require('express-validator');
const { pool } = require('../config/db');

/**
 * GET /api/stock/movements
 */
async function listMovements(_req, res, next) {
  try {
    const [movements] = await pool.execute(
      `SELECT sm.*, m.name AS medicine_name, m.product_type, m.category, u.name AS performed_by
       FROM stock_movements sm
       JOIN medicines m ON m.medicine_id = sm.medicine_id
       JOIN users u ON u.user_id = sm.user_id
       ORDER BY sm.created_at DESC
       LIMIT 100`
    );
    return res.json({ movements });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/stock/adjust (Shop Owner only)
 * Adds new stock (RESTOCK) or performs manual correction (ADJUSTMENT).
 */
async function adjustStock(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      conn.release();
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const { medicine_id, movement_type, quantity_change, reason } = req.body;
    const delta = Number(quantity_change);

    await conn.beginTransaction();

    const [rows] = await conn.execute(
      'SELECT medicine_id, name, quantity, min_stock_level FROM medicines WHERE medicine_id = ? FOR UPDATE',
      [medicine_id]
    );
    if (rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Product not found.' });
    }

    const previousQty = rows[0].quantity;
    const newQty = previousQty + delta;

    if (newQty < 0) {
      await conn.rollback();
      return res.status(400).json({ message: 'Stock quantity cannot become negative.' });
    }

    await conn.execute('UPDATE medicines SET quantity = ? WHERE medicine_id = ?', [newQty, medicine_id]);
    await conn.execute(
      `INSERT INTO stock_movements (medicine_id, user_id, movement_type, quantity_change, previous_quantity, new_quantity, reason)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [medicine_id, req.user.user_id, movement_type, delta, previousQty, newQty, reason || null]
    );

    await conn.commit();
    return res.json({
      message: 'Stock updated successfully.',
      medicine_id,
      previous_quantity: previousQty,
      new_quantity: newQty,
      is_low_stock: newQty <= rows[0].min_stock_level,
    });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

module.exports = { listMovements, adjustStock };
