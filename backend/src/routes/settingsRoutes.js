const express = require('express');
const { body } = require('express-validator');
const { getShopSettings, updateShopSettings } = require('../controllers/settingsController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

function isSafeInternalPath(value) {
  return typeof value === 'string' && /^\/(?!\/)/.test(value) && !value.includes('://');
}

const settingsValidation = [
  body('shop_name').trim().isLength({ min: 2, max: 120 }).withMessage('Shop name is required (2-120 characters).'),
  body('tagline').optional({ nullable: true }).isString().isLength({ max: 200 }).withMessage('Tagline must be 200 characters or less.'),
  body('address').optional({ nullable: true }).isString().isLength({ max: 255 }).withMessage('Address must be 255 characters or less.'),
  body('phone').optional({ nullable: true }).isString().isLength({ max: 40 }).withMessage('Phone must be 40 characters or less.'),
  body('email').optional({ nullable: true, checkFalsy: true }).isEmail().withMessage('Email must be valid.').isLength({ max: 120 }),
  body('opening_hours').optional({ nullable: true }).isString().isLength({ max: 120 }).withMessage('Opening hours must be 120 characters or less.'),
  body('footer_note').optional({ nullable: true }).isString().isLength({ max: 255 }).withMessage('Footer note must be 255 characters or less.'),
  body('copyright_text').optional({ nullable: true }).isString().isLength({ max: 160 }).withMessage('Copyright text must be 160 characters or less.'),
  body('payment_methods')
    .isArray({ min: 1, max: 20 })
    .withMessage('Payment methods must be an array (1-20 items).'),
  body('payment_methods.*')
    .isString()
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage('Each payment method must be a short string (max 30 chars).'),
  body('quick_links').isArray({ max: 20 }).withMessage('Quick links must be an array.'),
  body('quick_links.*.label').isString().trim().isLength({ min: 1, max: 40 }).withMessage('Quick link label is required (max 40 chars).'),
  body('quick_links.*.path')
    .isString()
    .trim()
    .custom((v) => isSafeInternalPath(v))
    .withMessage('Quick link path must be a safe internal path starting with /.'),
  body('support_links').isArray({ max: 20 }).withMessage('Support links must be an array.'),
  body('support_links.*.label').isString().trim().isLength({ min: 1, max: 40 }).withMessage('Support link label is required (max 40 chars).'),
  body('support_links.*.path')
    .isString()
    .trim()
    .custom((v) => isSafeInternalPath(v))
    .withMessage('Support link path must be a safe internal path starting with /.'),
];

// Public (needed on login/consumer pages)
router.get('/shop', getShopSettings);

// Shop Owner only
router.put('/shop', authenticate, requireRole('shop_owner'), settingsValidation, updateShopSettings);

module.exports = router;
