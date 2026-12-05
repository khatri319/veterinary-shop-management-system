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
const {
  PRODUCT_TYPES,
  isValidCategory,
  isValidAnimal,
  normalizeAnimalGroups,
  FOOD_TYPES,
} = require('../config/productCatalog');

const router = express.Router();

const medicineValidation = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Product name is required (2-120 characters).'),
  body('product_type')
    .optional({ checkFalsy: true })
    .isIn(PRODUCT_TYPES)
    .withMessage('Product type must be medicine, pet_food, or item.'),
  body('category')
    .trim()
    .notEmpty()
    .withMessage('Category is required.')
    .bail()
    .custom((value, { req }) => {
      const type = req.body.product_type || 'medicine';
      if (!PRODUCT_TYPES.includes(type)) return true; // product_type validator will catch
      if (!isValidCategory(type, value)) {
        throw new Error(`Category "${value}" is not valid for ${type}.`);
      }
      return true;
    }),
  body('brand')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Brand must be 100 characters or less.'),
  body('pack_size')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ max: 50 })
    .withMessage('Pack size must be 50 characters or less.'),
  body('food_type')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .custom((value, { req }) => {
      const type = req.body.product_type || 'medicine';
      if (value && type !== 'pet_food') {
        throw new Error('Food type is only allowed for pet food products.');
      }
      if (value && !FOOD_TYPES.includes(value)) {
        throw new Error('Invalid food type.');
      }
      return true;
    }),
  body('short_description')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Short description must be 100 characters or less.'),
  body('suitable_for')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Suitable for note must be 100 characters or less.'),
  body('unit_price').isFloat({ gt: 0 }).withMessage('Unit price must be greater than 0.'),
  body('min_stock_level')
    .optional({ checkFalsy: true })
    .isInt({ min: 0 })
    .withMessage('Minimum stock level must be 0 or greater.'),
  body('unit').optional({ checkFalsy: true }).trim().notEmpty().withMessage('Unit cannot be empty.'),
  body('animals')
    .optional({ nullable: true })
    .custom((value) => {
      const animals = normalizeAnimalGroups(value);
      // normalizeAnimalGroups already filters to valid groups; reject if input had unknown values
      const raw = Array.isArray(value) ? value : (value ? [value] : []);
      const unknown = raw
        .flatMap((v) => String(v).split(','))
        .map((s) => s.trim())
        .filter(Boolean)
        .filter((a) => !isValidAnimal(a) && !['Cattle','Buffalo','Goat','Sheep','Pig','Horse','Dog','Cat','Rabbit','Poultry','Duck','Fish','All Animals'].includes(a));
      if (unknown.length > 0) {
        throw new Error(`Invalid animal group: ${unknown[0]}`);
      }
      // also ensure at least mappable? no - optional
      return true;
    }),
];

router.use(authenticate);

// Accessible by Shop Owner, Shop Staff, and Consumer (consumers receive read-only projection)
router.get('/', listMedicines);

// Low-stock alerts are restricted to Shop Owner & Shop Staff only
router.get('/low-stock', requireRole('shop_owner', 'shop_staff'), getLowStockMedicines);

router.get('/:id', getMedicineById);

// Shop Owner & Shop Staff can add, edit, and delete products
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
