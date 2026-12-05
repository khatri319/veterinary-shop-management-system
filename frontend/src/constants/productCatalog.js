/**
 * Shared product catalog configuration (frontend mirror).
 * Keep in sync with backend/src/config/productCatalog.js.
 */

export const PRODUCT_TYPES = ['medicine', 'pet_food', 'item'];

export const PRODUCT_TYPE_LABELS = {
  medicine: 'Medicine',
  pet_food: 'Pet Food',
  item: 'Item',
};

export const CATEGORIES_BY_TYPE = {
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

export const ANIMALS = [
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

export const FOOD_TYPES = [
  'Starter',
  'Grower',
  'Layer',
  'Maintenance',
  'Puppy',
  'Adult',
  'All Stages',
  'Other',
];

export function getCategoriesForType(productType) {
  return CATEGORIES_BY_TYPE[productType] || [];
}
