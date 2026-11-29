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

const router = express.Router();

const medicineValidation = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Medicine name is required.'),
  body('category').trim().notEmpty().withMessage('Category is required.'),
  body('unit_price').isFloat({ gt: 0 }).withMessage('Unit price must be greater than 0.'),
  body('min_stock_level')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Minimum stock level must be 0 or greater.'),
  body('unit').optional().trim().notEmpty().withMessage('Unit cannot be empty.'),
];

router.use(authenticate);

// Accessible by both Shop Owner and Shop Staff
router.get('/', listMedicines);
router.get('/low-stock', getLowStockMedicines);
router.get('/:id', getMedicineById);

// Shop Owner only
router.post(
  '/',
  requireRole('shop_owner'),
  [...medicineValidation, body('quantity').optional().isInt({ min: 0 })],
  createMedicine
);
router.put('/:id', requireRole('shop_owner'), medicineValidation, updateMedicine);
router.delete('/:id', requireRole('shop_owner'), deleteMedicine);

module.exports = router;
