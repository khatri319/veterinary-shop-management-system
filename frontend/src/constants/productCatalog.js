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
    'Dewormer',
    'Feed Additive',
    'Other',
  ],
  pet_food: [
    'Dry Food',
    'Wet Food',
    'Grain/Feed',
    'Supplement',
    'Treats',
    'Mineral Block',
    'Other',
  ],
  item: [
    'Feeder/Bowl',
    'Grooming',
    'Equipment',
    'Accessories',
    'Aquarium',
    'Bird Supplies',
    'Other',
  ],
};

// 3 animal groups (replaces individual animals)
export const ANIMALS = ['Mammals', 'Birds', 'Fish'];

export const ANIMAL_GROUPS = [
  {
    value: 'Mammals',
    label: 'Mammals',
    examples: 'cattle, buffalo, goat, sheep, pig, horse, dog, cat, rabbit',
    icon: 'paw',
  },
  {
    value: 'Birds',
    label: 'Birds',
    examples: 'poultry, duck, parrots and other pet birds',
    icon: 'bird',
  },
  {
    value: 'Fish',
    label: 'Fish',
    examples: 'food fish and ornamental fish',
    icon: 'fish',
  },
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
