const { validationResult } = require('express-validator');
const { pool } = require('../config/db');

const DEFAULT_SETTINGS = {
  shop_name: 'Veterinary Shop',
  tagline: 'Trusted care for healthy animals',
  address: 'Add your address in Settings',
  phone: '',
  email: '',
  opening_hours: 'Add opening hours in Settings',
  footer_note: 'Serving your community with quality veterinary products.',
  copyright_text: '© 2026 Veterinary Shop. All rights reserved.',
  payment_methods: ['Cash'],
  quick_links: [
    { label: 'Products', path: '/medicines' },
    { label: 'Daily Sales', path: '/sales/daily' },
    { label: 'Stock', path: '/stock' },
    { label: 'My Account', path: '/change-password' },
  ],
  support_links: [
    { label: 'Dashboard', path: '/' },
    { label: 'Sales & Billing', path: '/sales' },
    { label: 'Product Catalog', path: '/catalog' },
  ],
};

function parseJsonField(value, fallback) {
  if (value == null || value === '') return fallback;
  if (typeof value === 'object') return value;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  }
  return fallback;
}

function normalizeSettings(row) {
  if (!row) return { ...DEFAULT_SETTINGS };
  return {
    shop_name: row.shop_name ?? DEFAULT_SETTINGS.shop_name,
    tagline: row.tagline ?? '',
    address: row.address ?? '',
    phone: row.phone ?? '',
    email: row.email ?? '',
    opening_hours: row.opening_hours ?? '',
    footer_note: row.footer_note ?? '',
    copyright_text: row.copyright_text ?? '',
    payment_methods: parseJsonField(row.payment_methods, DEFAULT_SETTINGS.payment_methods),
    quick_links: parseJsonField(row.quick_links, DEFAULT_SETTINGS.quick_links),
    support_links: parseJsonField(row.support_links, DEFAULT_SETTINGS.support_links),
  };
}

async function ensureSettingsRow() {
  await pool.execute(
    `INSERT INTO shop_settings (id, shop_name) VALUES (1, ?)
     ON DUPLICATE KEY UPDATE shop_name = shop_settings.shop_name`,
    [DEFAULT_SETTINGS.shop_name]
  );
}

async function getShopSettings(_req, res, next) {
  try {
    await ensureSettingsRow();
    const [rows] = await pool.execute('SELECT * FROM shop_settings WHERE id = 1 LIMIT 1');
    return res.json({ settings: normalizeSettings(rows[0]) });
  } catch (err) {
    return next(err);
  }
}

function sanitizeStringArray(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((v) => String(v || '').trim())
    .filter((v) => v.length > 0);
}

function sanitizeLinkArray(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      const label = String(item?.label || '').trim();
      const path = String(item?.path || '').trim();
      return { label, path };
    })
    .filter((item) => item.label && item.path);
}

async function updateShopSettings(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const body = req.body || {};
    const paymentMethods = sanitizeStringArray(body.payment_methods);
    const quickLinks = sanitizeLinkArray(body.quick_links);
    const supportLinks = sanitizeLinkArray(body.support_links);

    await ensureSettingsRow();
    await pool.execute(
      `UPDATE shop_settings
       SET shop_name = ?, tagline = ?, address = ?, phone = ?, email = ?, opening_hours = ?,
           footer_note = ?, copyright_text = ?, payment_methods = ?, quick_links = ?, support_links = ?
       WHERE id = 1`,
      [
        String(body.shop_name || '').trim(),
        String(body.tagline || '').trim() || null,
        String(body.address || '').trim() || null,
        String(body.phone || '').trim() || null,
        String(body.email || '').trim() || null,
        String(body.opening_hours || '').trim() || null,
        String(body.footer_note || '').trim() || null,
        String(body.copyright_text || '').trim() || null,
        JSON.stringify(paymentMethods.length ? paymentMethods : DEFAULT_SETTINGS.payment_methods),
        JSON.stringify(quickLinks.length ? quickLinks : DEFAULT_SETTINGS.quick_links),
        JSON.stringify(supportLinks.length ? supportLinks : DEFAULT_SETTINGS.support_links),
      ]
    );

    const [rows] = await pool.execute('SELECT * FROM shop_settings WHERE id = 1 LIMIT 1');
    return res.json({ message: 'Shop settings updated successfully.', settings: normalizeSettings(rows[0]) });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getShopSettings, updateShopSettings, normalizeSettings, DEFAULT_SETTINGS };
