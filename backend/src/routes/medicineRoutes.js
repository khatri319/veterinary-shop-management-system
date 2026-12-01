const express = require('express');
const { body } = require('express-validator');
const {
  listMedicines,
  getLowStockMedicines,
  getMedicineById,
  createMedicine,
  updateMedicine,
  deleteMedicine,
} = require('../controllers/medicineController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');
const { uploadMedicineImage } = require('../middleware/uploadMiddleware');

const router = express.Router();

const medicineValidation = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Medicine name is required.'),
  body('category').trim().notEmpty().withMessage('Category is required.'),
  body('short_description')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Short description must be 100 characters or less.'),
  body('unit_price').isFloat({ gt: 0 }).withMessage('Unit price must be greater than 0.'),
  body('min_stock_level')
    .optional({ checkFalsy: true })
    .isInt({ min: 0 })
    .withMessage('Minimum stock level must be 0 or greater.'),
  body('unit').optional({ checkFalsy: true }).trim().notEmpty().withMessage('Unit cannot be empty.'),
];

router.use(authenticate);

// Accessible by Shop Owner, Shop Staff, and Consumer (consumers receive read-only projection)
router.get('/', listMedicines);

// Low-stock alerts are restricted to Shop Owner & Shop Staff only
router.get('/low-stock', requireRole('shop_owner', 'shop_staff'), getLowStockMedicines);

router.get('/:id', getMedicineById);

// Shop Owner & Shop Staff can add, edit, and delete medicines
router.post(
  '/',
  requireRole('shop_owner', 'shop_staff'),
  uploadMedicineImage,
  [...medicineValidation, body('quantity').optional({ checkFalsy: true }).isInt({ min: 0 })],
  createMedicine
);

router.put(
  '/:id',
  requireRole('shop_owner', 'shop_staff'),
  uploadMedicineImage,
  medicineValidation,
  updateMedicine
);

router.delete('/:id', requireRole('shop_owner', 'shop_staff'), deleteMedicine);

module.exports = router;
