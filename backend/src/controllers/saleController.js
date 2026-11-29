const { validationResult } = require('express-validator');
const { pool } = require('../config/db');

function generateBillNumber() {
  const now = new Date();
  const ymd = now.toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `VET-${ymd}-${rand}`;
}

/**
 * POST /api/sales
 * Records a customer sale atomically:
 * 1. Validates requested quantities against current stock (FOR UPDATE lock).
 * 2. Automatically calculates line totals (Quantity * Unit Price) & grand total.
 * 3. Automatically deducts medicine stock and records stock_movements.
 * 4. Returns digital bill data including any triggered low-stock warnings.
 */
async function createSale(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      conn.release();
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const { customer_name = 'Walk-in Customer', items } = req.body;
    await conn.beginTransaction();

    let totalAmount = 0;
    const processedItems = [];
    const lowStockWarnings = [];

    for (const item of items) {
      const qtySold = Number(item.quantity);
      const [medRows] = await conn.execute(
        'SELECT medicine_id, name, unit, unit_price, quantity, min_stock_level FROM medicines WHERE medicine_id = ? FOR UPDATE',
        [item.medicine_id]
      );

      if (medRows.length === 0) {
        await conn.rollback();
        return res.status(404).json({ message: `Medicine ID ${item.medicine_id} not found.` });
      }

      const med = medRows[0];
      if (med.quantity < qtySold) {
        await conn.rollback();
        return res.status(400).json({
          message: `Insufficient stock for ${med.name}. Available: ${med.quantity}, Requested: ${qtySold}.`,
        });
      }

      const lineTotal = Number((med.unit_price * qtySold).toFixed(2));
      totalAmount = Number((totalAmount + lineTotal).toFixed(2));
      const newQuantity = med.quantity - qtySold;

      processedItems.push({
        medicine_id: med.medicine_id,
        medicine_name: med.name,
        unit: med.unit,
        quantity: qtySold,
        unit_price: med.unit_price,
        line_total: lineTotal,
        previous_quantity: med.quantity,
        new_quantity: newQuantity,
      });

      if (newQuantity <= med.min_stock_level) {
        lowStockWarnings.push({
          medicine_id: med.medicine_id,
          name: med.name,
          remaining_quantity: newQuantity,
          min_stock_level: med.min_stock_level,
        });
      }
    }

    const billNumber = generateBillNumber();
    const [saleResult] = await conn.execute(
      'INSERT INTO sales (bill_number, user_id, customer_name, total_amount) VALUES (?, ?, ?, ?)',
      [billNumber, req.user.user_id, customer_name.trim() || 'Walk-in Customer', totalAmount]
    );
    const saleId = saleResult.insertId;

    for (const item of processedItems) {
      await conn.execute(
        'INSERT INTO sale_items (sale_id, medicine_id, quantity, unit_price, line_total) VALUES (?, ?, ?, ?, ?)',
        [saleId, item.medicine_id, item.quantity, item.unit_price, item.line_total]
      );

      await conn.execute('UPDATE medicines SET quantity = ? WHERE medicine_id = ?', [
        item.new_quantity,
        item.medicine_id,
      ]);

      await conn.execute(
        `INSERT INTO stock_movements (medicine_id, user_id, sale_id, movement_type, quantity_change, previous_quantity, new_quantity, reason)
         VALUES (?, ?, ?, 'SALE', ?, ?, ?, ?)`,
        [
          item.medicine_id,
          req.user.user_id,
          saleId,
          -item.quantity,
          item.previous_quantity,
          item.new_quantity,
          `Automatic deduction for bill ${billNumber}`,
        ]
      );
    }

    await conn.commit();

    return res.status(201).json({
      message: 'Sale recorded and stock updated automatically.',
      bill: {
        sale_id: saleId,
        bill_number: billNumber,
        customer_name: customer_name.trim() || 'Walk-in Customer',
        sold_by: req.user.name,
        total_amount: totalAmount,
        sale_date: new Date().toISOString(),
        items: processedItems,
      },
      low_stock_warnings: lowStockWarnings,
    });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

/**
 * GET /api/sales
 */
async function listSales(_req, res, next) {
  try {
    const [sales] = await pool.execute(
      `SELECT s.*, u.name AS sold_by
       FROM sales s
       JOIN users u ON u.user_id = s.user_id
       ORDER BY s.sale_date DESC
       LIMIT 100`
    );
    return res.json({ sales });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/sales/:id/bill
 */
async function getDigitalBill(req, res, next) {
  try {
    const [sales] = await pool.execute(
      `SELECT s.*, u.name AS sold_by
       FROM sales s
       JOIN users u ON u.user_id = s.user_id
       WHERE s.sale_id = ? LIMIT 1`,
      [req.params.id]
    );
    if (sales.length === 0) {
      return res.status(404).json({ message: 'Sale record not found.' });
    }

    const [items] = await pool.execute(
      `SELECT si.*, m.name AS medicine_name, m.unit
       FROM sale_items si
       JOIN medicines m ON m.medicine_id = si.medicine_id
       WHERE si.sale_id = ?`,
      [req.params.id]
    );

    return res.json({ bill: { ...sales[0], items } });
  } catch (err) {
    return next(err);
  }
}

module.exports = { createSale, listSales, getDigitalBill };
