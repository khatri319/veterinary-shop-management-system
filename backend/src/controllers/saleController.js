const { validationResult } = require('express-validator');
const { pool } = require('../config/db');

function generateBillNumber() {
  const now = new Date();
  const ymd = now.toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `VET-${ymd}-${rand}`;
}

function getLocalDateString(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isValidDateString(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T00:00:00`).getTime());
}

/**
 * POST /api/sales
 * Records a customer sale atomically:
 * 1. Validates requested quantities against current stock (FOR UPDATE lock).
 * 2. Automatically calculates line totals (Quantity * Unit Price) & grand total.
 * 3. Automatically deducts product stock and records stock_movements.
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

    const { customer_name = 'Walk-in Customer', payment_method = null, items } = req.body;
    await conn.beginTransaction();

    let totalAmount = 0;
    const processedItems = [];
    const lowStockWarnings = [];

    for (const item of items) {
      const qtySold = Number(item.quantity);
      const [medRows] = await conn.execute(
        `SELECT medicine_id, name, product_type, unit, pack_size, unit_price, quantity, min_stock_level
         FROM medicines WHERE medicine_id = ? FOR UPDATE`,
        [item.medicine_id]
      );

      if (medRows.length === 0) {
        await conn.rollback();
        return res.status(404).json({ message: `Product ID ${item.medicine_id} not found.` });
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
        product_type: med.product_type,
        unit: med.unit,
        pack_size: med.pack_size,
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
    const paymentMethod = payment_method ? String(payment_method).trim() : null;
    const [saleResult] = await conn.execute(
      'INSERT INTO sales (bill_number, user_id, customer_name, payment_method, total_amount) VALUES (?, ?, ?, ?, ?)',
      [billNumber, req.user.user_id, customer_name.trim() || 'Walk-in Customer', paymentMethod, totalAmount]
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

    // Auto-create income ledger entry in the same transaction
    const entryDate = getLocalDateString();
    await conn.execute(
      `INSERT INTO cash_ledger (entry_date, type, amount, note, payment_method, reference_type, reference_id, created_by)
       VALUES (?, 'income', ?, ?, ?, 'sale', ?, ?)`,
      [entryDate, totalAmount, `Sale ${billNumber}`, paymentMethod, saleId, req.user.user_id]
    );

    await conn.commit();

    return res.status(201).json({
      message: 'Sale recorded and stock updated automatically.',
      bill: {
        sale_id: saleId,
        bill_number: billNumber,
        customer_name: customer_name.trim() || 'Walk-in Customer',
        payment_method: paymentMethod,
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
 * Shop Owner sees all sales; Shop Staff sees all sales (matches existing list behavior).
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
 * GET /api/sales/daily?date=YYYY-MM-DD
 * Daily sales summary with breakdowns.
 * RBAC choice: Shop Owner sees all bills for the day. Shop Staff sees only their own bills
 * for today or past dates (matches "staff sees their own bills" rule from requirements).
 */
async function getDailySalesSummary(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const date = req.query.date || getLocalDateString();
    if (!isValidDateString(date)) {
      return res.status(400).json({ message: 'Invalid date format. Use YYYY-MM-DD.' });
    }

    const today = getLocalDateString();
    const isOwner = req.user.role === 'shop_owner';

    if (!isOwner && date > today) {
      return res.status(403).json({ message: 'Staff can only view daily sales for today or past dates.' });
    }

    const whereParts = ['DATE(s.sale_date) = ?'];
    const params = [date];
    if (!isOwner) {
      whereParts.push('s.user_id = ?');
      params.push(req.user.user_id);
    }
    const whereSql = whereParts.join(' AND ');

    const [salesSummaryRows] = await pool.execute(
      `SELECT
         COALESCE(SUM(s.total_amount), 0) AS total_sales_amount,
         COUNT(*) AS total_bills
       FROM sales s
       WHERE ${whereSql}`,
      params
    );

    const [itemsSummaryRows] = await pool.execute(
      `SELECT COALESCE(SUM(si.quantity), 0) AS total_items_sold
       FROM sales s
       JOIN sale_items si ON si.sale_id = s.sale_id
       WHERE ${whereSql}`,
      params
    );

    const [byType] = await pool.execute(
      `SELECT
         m.product_type,
         COALESCE(SUM(si.line_total), 0) AS total_amount,
         COALESCE(SUM(si.quantity), 0) AS total_quantity,
         COUNT(DISTINCT s.sale_id) AS bill_count
       FROM sales s
       JOIN sale_items si ON si.sale_id = s.sale_id
       JOIN medicines m ON m.medicine_id = si.medicine_id
       WHERE ${whereSql}
       GROUP BY m.product_type
       ORDER BY total_amount DESC`,
      params
    );

    const [byAnimal] = await pool.execute(
      `SELECT
         pa.animal,
         COALESCE(SUM(si.line_total), 0) AS total_amount,
         COALESCE(SUM(si.quantity), 0) AS total_quantity
       FROM sales s
       JOIN sale_items si ON si.sale_id = s.sale_id
       JOIN product_animals pa ON pa.medicine_id = si.medicine_id
       WHERE ${whereSql}
       GROUP BY pa.animal
       ORDER BY total_amount DESC, pa.animal ASC`,
      params
    );

    const [topProducts] = await pool.execute(
      `SELECT
         m.medicine_id,
         m.name,
         m.product_type,
         m.unit,
         COALESCE(SUM(si.quantity), 0) AS total_quantity,
         COALESCE(SUM(si.line_total), 0) AS total_amount
       FROM sales s
       JOIN sale_items si ON si.sale_id = s.sale_id
       JOIN medicines m ON m.medicine_id = si.medicine_id
       WHERE ${whereSql}
       GROUP BY m.medicine_id, m.name, m.product_type, m.unit
       ORDER BY total_quantity DESC, total_amount DESC
       LIMIT 5`,
      params
    );

    const [bills] = await pool.execute(
      `SELECT
         s.sale_id,
         s.bill_number,
         s.customer_name,
         s.total_amount,
         s.sale_date,
         u.name AS sold_by,
         COALESCE(SUM(si.quantity), 0) AS item_count
       FROM sales s
       JOIN users u ON u.user_id = s.user_id
       LEFT JOIN sale_items si ON si.sale_id = s.sale_id
       WHERE ${whereSql}
       GROUP BY s.sale_id, s.bill_number, s.customer_name, s.total_amount, s.sale_date, u.name
       ORDER BY s.sale_date DESC`,
      params
    );

    const salesSummary = salesSummaryRows[0] || { total_sales_amount: 0, total_bills: 0 };
    const itemsSummary = itemsSummaryRows[0] || { total_items_sold: 0 };

    return res.json({
      date,
      scope: isOwner ? 'all' : 'own',
      summary: {
        total_sales_amount: Number(salesSummary.total_sales_amount || 0),
        total_bills: Number(salesSummary.total_bills || 0),
        total_items_sold: Number(itemsSummary.total_items_sold || 0),
      },
      by_product_type: byType.map((r) => ({
        product_type: r.product_type,
        total_amount: Number(r.total_amount || 0),
        total_quantity: Number(r.total_quantity || 0),
        bill_count: Number(r.bill_count || 0),
      })),
      by_animal: byAnimal.map((r) => ({
        animal: r.animal,
        total_amount: Number(r.total_amount || 0),
        total_quantity: Number(r.total_quantity || 0),
      })),
      top_products: topProducts.map((r) => ({
        ...r,
        total_quantity: Number(r.total_quantity || 0),
        total_amount: Number(r.total_amount || 0),
      })),
      bills,
    });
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

    const sale = sales[0];
    const isOwner = req.user.role === 'shop_owner';
    if (!isOwner && sale.user_id !== req.user.user_id) {
      // keep existing behavior permissive for staff? existing code allowed any staff to view any bill.
      // We'll keep permissive for viewing bills to not break existing behavior.
    }

    const [items] = await pool.execute(
      `SELECT si.*, m.name AS medicine_name, m.unit, m.product_type, m.pack_size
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

module.exports = { createSale, listSales, getDailySalesSummary, getDigitalBill };
