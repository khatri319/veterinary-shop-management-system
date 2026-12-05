/**
 * Shared product catalog configuration.
 * Used by backend validation and mirrored in frontend/src/constants/productCatalog.js.
 * Keep both files in sync.
 */

const PRODUCT_TYPES = ['medicine', 'pet_food', 'item'];

const PRODUCT_TYPE_LABELS = {
  medicine: 'Medicine',
  pet_food: 'Pet Food',
  item: 'Item',
};

const CATEGORIES_BY_TYPE = {
  medicine: [
    'Antibiotic',
    'Antiparasitic',
    'Vitamin',
    'Mineral',
    'Hormone',
    'Corticosteroid',
    'Antiprotozoal',
    'Vaccine',
    'Other',
  ],
  pet_food: [
    'Dry Food',
    'Wet Food',
    'Grain/Feed',
    'Supplement',
    'Treats',
    'Other',
  ],
  item: [
    'Feeder/Bowl',
    'Grooming',
    'Equipment',
    'Accessories',
    'Other',
  ],
};

const ANIMALS = [
  'Cattle',
  'Buffalo',
  'Goat',
  'Sheep',
  'Pig',
  'Poultry',
  'Duck',
  'Horse',
  'Dog',
  'Cat',
  'Fish',
  'Rabbit',
  'All Animals',
];

const FOOD_TYPES = [
  'Starter',
  'Grower',
  'Layer',
  'Maintenance',
  'Puppy',
  'Adult',
  'All Stages',
  'Other',
];

function isValidProductType(value) {
  return PRODUCT_TYPES.includes(value);
}

function isValidCategory(productType, category) {
  const list = CATEGORIES_BY_TYPE[productType];
  return Array.isArray(list) && list.includes(category);
}

function isValidAnimal(animal) {
  return ANIMALS.includes(animal);
}

function normalizeAnimals(value) {
  if (Array.isArray(value)) {
    // multer may give array of strings; also handle single JSON-string element
    if (value.length === 1 && typeof value[0] === 'string' && value[0].trim().startsWith('[')) {
      return normalizeAnimals(value[0]);
    }
    return value.map((v) => String(v).trim()).filter(Boolean);
  }
  if (typeof value === 'string' && value.trim()) {
    const trimmed = value.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return parsed.map((v) => String(v).trim()).filter(Boolean);
      } catch {
        // fall through to comma parsing
      }
    }
    // comma-separated or single value
    return trimmed.split(',').map((v) => v.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
  }
  return [];
}

module.exports = {
  PRODUCT_TYPES,
  PRODUCT_TYPE_LABELS,
  CATEGORIES_BY_TYPE,
  ANIMALS,
  FOOD_TYPES,
  isValidProductType,
  isValidCategory,
  isValidAnimal,
  normalizeAnimals,
};
