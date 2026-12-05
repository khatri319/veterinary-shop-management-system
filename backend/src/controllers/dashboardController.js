const { validationResult } = require('express-validator');
const { pool } = require('../config/db');

function getLocalDateString(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isValidDateString(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T00:00:00`).getTime());
}

function shiftDate(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  return getLocalDateString(d);
}

async function getOpeningForDate(date) {
  const [rows] = await pool.execute(
    `SELECT entry_id, amount, note, created_at
     FROM cash_ledger
     WHERE entry_date = ? AND type = 'opening'
     ORDER BY entry_id DESC LIMIT 1`,
    [date]
  );
  return rows[0] || null;
}

async function getNetMovementBetween(startDate, endDate, includeStart = true, includeEnd = true) {
  // net = income+deposit - expense-withdrawal (excluding opening)
  const opStart = includeStart ? '>=' : '>';
  const opEnd = includeEnd ? '<=' : '<';
  const [rows] = await pool.execute(
    `SELECT
       COALESCE(SUM(CASE WHEN type IN ('income','deposit') THEN amount ELSE 0 END), 0) AS money_in,
       COALESCE(SUM(CASE WHEN type IN ('expense','withdrawal') THEN amount ELSE 0 END), 0) AS money_out
     FROM cash_ledger
     WHERE entry_date ${opStart} ? AND entry_date ${opEnd} ? AND type <> 'opening'`,
    [startDate, endDate]
  );
  return {
    money_in: Number(rows[0]?.money_in || 0),
    money_out: Number(rows[0]?.money_out || 0),
  };
}

async function computeOpeningBalance(date) {
  // Use explicit opening for the date if present.
  const explicit = await getOpeningForDate(date);
  if (explicit) return { amount: Number(explicit.amount || 0), source: 'manual', entry: explicit };

  // Otherwise derive from latest opening on/before previous day + net movements up to previous day.
  const prevDate = shiftDate(date, -1);
  const [rows] = await pool.execute(
    `SELECT entry_date, amount
     FROM cash_ledger
     WHERE type = 'opening' AND entry_date <= ?
     ORDER BY entry_date DESC, entry_id DESC
     LIMIT 1`,
    [prevDate]
  );

  if (rows.length === 0) {
    // No prior opening; carry forward net movements before date.
    const net = await getNetMovementBetween('1970-01-01', prevDate, true, true);
    return { amount: Number((net.money_in - net.money_out).toFixed(2)), source: 'carried', entry: null };
  }

  const baseDate = String(rows[0].entry_date).slice(0, 10);
  const baseAmount = Number(rows[0].amount || 0);
  const net = await getNetMovementBetween(baseDate, prevDate, true, true); // includes base day movements
  return { amount: Number((baseAmount + net.money_in - net.money_out).toFixed(2)), source: 'carried', entry: null };
}

async function getDayLedgerTotals(date) {
  const [rows] = await pool.execute(
    `SELECT
       COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS income,
       COALESCE(SUM(CASE WHEN type = 'deposit' THEN amount ELSE 0 END), 0) AS deposit,
       COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expense,
       COALESCE(SUM(CASE WHEN type = 'withdrawal' THEN amount ELSE 0 END), 0) AS withdrawal
     FROM cash_ledger
     WHERE entry_date = ? AND type <> 'opening'`,
    [date]
  );
  const r = rows[0] || {};
  return {
    income: Number(r.income || 0),
    deposit: Number(r.deposit || 0),
    expense: Number(r.expense || 0),
    withdrawal: Number(r.withdrawal || 0),
  };
}

async function getSalesSummaryForDate(date, user, ownOnly) {
  const where = ['DATE(s.sale_date) = ?'];
  const params = [date];
  if (ownOnly) {
    where.push('s.user_id = ?');
    params.push(user.user_id);
  }
  const whereSql = where.join(' AND ');

  const [summaryRows] = await pool.execute(
    `SELECT COALESCE(SUM(s.total_amount),0) AS total_sales_amount, COUNT(*) AS total_bills
     FROM sales s WHERE ${whereSql}`,
    params
  );
  const [itemsRows] = await pool.execute(
    `SELECT COALESCE(SUM(si.quantity),0) AS total_items_sold
     FROM sales s JOIN sale_items si ON si.sale_id=s.sale_id WHERE ${whereSql}`,
    params
  );
  const [byPayment] = await pool.execute(
    `SELECT COALESCE(NULLIF(TRIM(s.payment_method), ''), 'Unspecified') AS method,
            COALESCE(SUM(s.total_amount),0) AS total_amount, COUNT(*) AS bill_count
     FROM sales s WHERE ${whereSql}
     GROUP BY COALESCE(NULLIF(TRIM(s.payment_method), ''), 'Unspecified')
     ORDER BY total_amount DESC`,
    params
  );

  return {
    total_sales_amount: Number(summaryRows[0]?.total_sales_amount || 0),
    total_bills: Number(summaryRows[0]?.total_bills || 0),
    total_items_sold: Number(itemsRows[0]?.total_items_sold || 0),
    by_payment_method: byPayment.map((r) => ({
      method: r.method,
      total_amount: Number(r.total_amount || 0),
      bill_count: Number(r.bill_count || 0),
    })),
  };
}

async function getDashboardSummary(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const date = req.query.date || getLocalDateString();
    if (!isValidDateString(date)) {
      return res.status(400).json({ message: 'Invalid date format. Use YYYY-MM-DD.' });
    }

    const isOwner = req.user.role === 'shop_owner';
    const isStaff = req.user.role === 'shop_staff';
    if (!isOwner && !isStaff) {
      return res.status(403).json({ message: 'Forbidden.' });
    }

    const today = getLocalDateString();
    if (!isOwner && date > today) {
      return res.status(403).json({ message: 'Staff can only view today or past dates.' });
    }

    const yesterday = shiftDate(date, -1);
    const ownOnly = !isOwner;
    const salesToday = await getSalesSummaryForDate(date, req.user, ownOnly);
    const salesYesterday = await getSalesSummaryForDate(yesterday, req.user, ownOnly);

    const yesterdayAmt = salesYesterday.total_sales_amount;
    const todayAmt = salesToday.total_sales_amount;
    let pctChange = null;
    if (yesterdayAmt === 0) {
      pctChange = todayAmt === 0 ? 0 : 100;
    } else {
      pctChange = Number((((todayAmt - yesterdayAmt) / yesterdayAmt) * 100).toFixed(1));
    }

    // Last 7 days chart (inclusive of selected date)
    const last7 = [];
    for (let i = 6; i >= 0; i--) {
      const d = shiftDate(date, -i);
      // eslint-disable-next-line no-await-in-loop
      const s = await getSalesSummaryForDate(d, req.user, ownOnly);
      last7.push({ date: d, total_sales_amount: s.total_sales_amount, total_bills: s.total_bills });
    }

    // Recent bills (owner: all, staff: own)
    const billWhere = ['DATE(s.sale_date) = ?'];
    const billParams = [date];
    if (ownOnly) { billWhere.push('s.user_id = ?'); billParams.push(req.user.user_id); }
    const [recentBills] = await pool.execute(
      `SELECT s.sale_id, s.bill_number, s.customer_name, s.total_amount, s.sale_date, s.payment_method, u.name AS sold_by,
              COALESCE(SUM(si.quantity),0) AS item_count
       FROM sales s JOIN users u ON u.user_id=s.user_id
       LEFT JOIN sale_items si ON si.sale_id=s.sale_id
       WHERE ${billWhere.join(' AND ')}
       GROUP BY s.sale_id, s.bill_number, s.customer_name, s.total_amount, s.sale_date, s.payment_method, u.name
       ORDER BY s.sale_date DESC LIMIT 8`,
      billParams
    );

    // Top selling products today
    const [topProducts] = await pool.execute(
      `SELECT m.medicine_id, m.name, m.product_type, m.unit,
              COALESCE(SUM(si.quantity),0) AS total_quantity,
              COALESCE(SUM(si.line_total),0) AS total_amount
       FROM sales s
       JOIN sale_items si ON si.sale_id=s.sale_id
       JOIN medicines m ON m.medicine_id=si.medicine_id
       WHERE ${billWhere.join(' AND ')}
       GROUP BY m.medicine_id, m.name, m.product_type, m.unit
       ORDER BY total_quantity DESC, total_amount DESC
       LIMIT 5`,
      billParams
    );

    // Low stock and expiring soon (all products) - visible to both owner/staff
    const [lowStock] = await pool.execute(
      `SELECT medicine_id, name, product_type, quantity, min_stock_level, unit
       FROM medicines WHERE quantity <= min_stock_level
       ORDER BY quantity ASC, name ASC LIMIT 8`
    );
    const [expiringSoon] = await pool.execute(
      `SELECT medicine_id, name, product_type, quantity, unit, expiry_date
       FROM medicines
       WHERE expiry_date IS NOT NULL AND expiry_date >= CURDATE() AND expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY)
       ORDER BY expiry_date ASC, name ASC LIMIT 8`
    );

    let balance = null;
    if (isOwner) {
      const opening = await computeOpeningBalance(date);
      const totals = await getDayLedgerTotals(date);
      const moneyIn = Number((totals.income + totals.deposit).toFixed(2));
      const moneyOut = Number((totals.expense + totals.withdrawal).toFixed(2));
      const closing = Number((opening.amount + moneyIn - moneyOut).toFixed(2));
      balance = {
        opening_balance: opening.amount,
        opening_source: opening.source,
        money_in: moneyIn,
        money_out: moneyOut,
        sales_income: totals.income,
        deposits: totals.deposit,
        expenses: totals.expense,
        withdrawals: totals.withdrawal,
        closing_balance: closing,
      };
    }

    return res.json({
      date,
      role_scope: isOwner ? 'all' : 'own',
      sales: {
        ...salesToday,
        yesterday_total_sales_amount: yesterdayAmt,
        pct_change_vs_yesterday: pctChange,
      },
      balance, // null for staff
      chart_last_7_days: last7,
      recent_bills: recentBills,
      top_products: topProducts.map((r) => ({
        ...r,
        total_quantity: Number(r.total_quantity || 0),
        total_amount: Number(r.total_amount || 0),
      })),
      low_stock: lowStock,
      expiring_soon: expiringSoon,
    });
  } catch (err) {
    return next(err);
  }
}

// ---- Ledger endpoints (Shop Owner only) ----

async function listLedgerEntries(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    const date = req.query.date || getLocalDateString();
    if (!isValidDateString(date)) return res.status(400).json({ message: 'Invalid date format. Use YYYY-MM-DD.' });

    const opening = await computeOpeningBalance(date);
    const [rows] = await pool.execute(
      `SELECT l.*, u.name AS created_by_name
       FROM cash_ledger l JOIN users u ON u.user_id = l.created_by
       WHERE l.entry_date = ? AND l.type <> 'opening'
       ORDER BY l.created_at ASC, l.entry_id ASC`,
      [date]
    );

    let running = Number(opening.amount || 0);
    const entries = rows.map((r) => {
      const amt = Number(r.amount || 0);
      const isIn = ['income', 'deposit'].includes(r.type);
      const isOut = ['expense', 'withdrawal'].includes(r.type);
      if (isIn) running = Number((running + amt).toFixed(2));
      if (isOut) running = Number((running - amt).toFixed(2));
      return { ...r, amount: amt, direction: isIn ? 'in' : 'out', running_balance: running };
    });

    const totals = await getDayLedgerTotals(date);
    return res.json({
      date,
      opening_balance: opening.amount,
      opening_source: opening.source,
      totals,
      closing_balance: Number((opening.amount + totals.income + totals.deposit - totals.expense - totals.withdrawal).toFixed(2)),
      entries,
    });
  } catch (err) {
    return next(err);
  }
}

async function createLedgerEntry(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: 'Validation failed', errors: errors.array() });

    const { entry_date, type, amount, note, payment_method } = req.body;
    const date = entry_date || getLocalDateString();
    const amt = Number(amount);

    if (type === 'opening') {
      // Upsert opening for the day (replace existing)
      const existing = await getOpeningForDate(date);
      if (existing) {
        await pool.execute(
          `UPDATE cash_ledger SET amount = ?, note = ?, payment_method = ?, created_by = ?, created_at = CURRENT_TIMESTAMP
           WHERE entry_id = ?`,
          [amt, note || null, payment_method || null, req.user.user_id, existing.entry_id]
        );
        return res.json({ message: 'Opening balance updated.' });
      }
    }

    await pool.execute(
      `INSERT INTO cash_ledger (entry_date, type, amount, note, payment_method, reference_type, reference_id, created_by)
       VALUES (?, ?, ?, ?, ?, NULL, NULL, ?)`,
      [date, type, amt, note || null, payment_method || null, req.user.user_id]
    );

    return res.status(201).json({ message: 'Ledger entry added.' });
  } catch (err) {
    return next(err);
  }
}

async function deleteLedgerEntry(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.execute(
      'SELECT entry_id, reference_type, reference_id, type FROM cash_ledger WHERE entry_id = ? LIMIT 1',
      [id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Ledger entry not found.' });
    const entry = rows[0];
    if (entry.reference_type === 'sale' || entry.reference_id) {
      return res.status(400).json({ message: 'Auto-created sale entries cannot be deleted.' });
    }
    await pool.execute('DELETE FROM cash_ledger WHERE entry_id = ?', [id]);
    return res.json({ message: 'Ledger entry deleted.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getDashboardSummary, listLedgerEntries, createLedgerEntry, deleteLedgerEntry, getLocalDateString, isValidDateString };
