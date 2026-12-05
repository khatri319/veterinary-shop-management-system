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
const ANIMALS = ['Mammals', 'Birds', 'Fish'];

const ANIMAL_GROUPS = [
  {
    value: 'Mammals',
    label: 'Mammals',
    examples: 'cattle, buffalo, goat, sheep, pig, horse, dog, cat, rabbit',
  },
  {
    value: 'Birds',
    label: 'Birds',
    examples: 'poultry, duck, parrots and other pet birds',
  },
  {
    value: 'Fish',
    label: 'Fish',
    examples: 'food fish and ornamental fish',
  },
];

const LEGACY_ANIMAL_TO_GROUP = {
  Cattle: 'Mammals',
  Buffalo: 'Mammals',
  Goat: 'Mammals',
  Sheep: 'Mammals',
  Pig: 'Mammals',
  Horse: 'Mammals',
  Dog: 'Mammals',
  Cat: 'Mammals',
  Rabbit: 'Mammals',
  Poultry: 'Birds',
  Duck: 'Birds',
  Fish: 'Fish',
  'All Animals': ['Mammals', 'Birds', 'Fish'],
};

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

function normalizeAnimalGroups(value) {
  const raw = normalizeAnimals(value);
  const out = [];
  for (const item of raw) {
    if (isValidAnimal(item)) {
      out.push(item);
      continue;
    }
    const mapped = LEGACY_ANIMAL_TO_GROUP[item];
    if (Array.isArray(mapped)) out.push(...mapped);
    else if (mapped) out.push(mapped);
    // unknown legacy values are ignored
  }
  return [...new Set(out)].filter(isValidAnimal);
}

function normalizeAnimals(value) {
  if (value == null || value === '') return [];
  if (Array.isArray(value)) {
    // multer may give array of strings; also handle single JSON-string element
    if (value.length === 1 && typeof value[0] === 'string') {
      const inner = value[0].trim();
      if (inner.startsWith('[') || inner.includes(',')) {
        return normalizeAnimals(inner);
      }
    }
    return value.flatMap((v) => normalizeAnimals(v));
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return parsed.flatMap((v) => normalizeAnimals(v));
      } catch {
        // fall through to manual extraction
      }
    }
    // comma-separated, JSON-ish fragments, or single value
    return trimmed
      .split(',')
      .map((v) => v.trim().replace(/^[[]"'\\s]+|[[]"'\\s]+$/g, '').trim())
      .filter(Boolean);
  }
  return [];
}

module.exports = {
  PRODUCT_TYPES,
  PRODUCT_TYPE_LABELS,
  CATEGORIES_BY_TYPE,
  ANIMALS,
  ANIMAL_GROUPS,
  LEGACY_ANIMAL_TO_GROUP,
  FOOD_TYPES,
  isValidProductType,
  isValidCategory,
  isValidAnimal,
  normalizeAnimals,
  normalizeAnimalGroups,
};
