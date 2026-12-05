-- ============================================================
-- Veterinary Shop Management System — Sample Seed Data
-- Only safe, non-credential data is included.
-- Do NOT seed real passwords or API keys here.
-- Run after schema.sql on a fresh database.
-- ============================================================

USE veterinary_shop_db;

-- -------------------------------------------------------
-- Sample Products (medicines, pet foods, and shop items)
-- -------------------------------------------------------
INSERT INTO medicines
  (medicine_id, name, product_type, category, brand, pack_size, food_type, short_description, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
VALUES
  -- Medicines (existing catalog)
  (1,  'Amoxicillin 250mg',         'medicine', 'Antibiotic',     'VetPharm',    '10 strips', NULL,        'Broad-spectrum antibiotic for cattle',       '/images/medicine-placeholder.svg', 120.00,  80, 15, 'strip',  '2027-06-30', 'Broad-spectrum antibiotic for bacterial infections in animals'),
  (2,  'Ivermectin 1% Injectable',  'medicine', 'Antiparasitic',  'AgroVet',     '100 ml',    NULL,        'Parasite control for cattle and goats',      '/images/medicine-placeholder.svg', 350.00,  40, 10, 'vial',   '2027-03-31', 'Broad-spectrum antiparasitic for cattle, sheep, and goats'),
  (3,  'Oxytetracycline 200mg/mL',  'medicine', 'Antibiotic',     'VetPharm',    '100 ml',    NULL,        'Injectable antibiotic for livestock care',   '/images/medicine-placeholder.svg', 420.00,  30, 10, 'vial',   '2027-05-31', 'Injectable broad-spectrum antibiotic for livestock'),
  (4,  'Vitamins AD3E Injection',   'medicine', 'Vitamin',        'NutriVet',    '100 ml',    NULL,        'Growth and immunity vitamin booster',        '/images/medicine-placeholder.svg', 180.00,  60, 20, 'vial',   '2027-08-31', 'Fat-soluble vitamins for growth and immune support'),
  (5,  'Metronidazole 400mg',       'medicine', 'Antiprotozoal',  'MediCare Vet','10 tablets',NULL,        'Treats protozoal and anaerobic infections',  '/images/medicine-placeholder.svg',  95.00,  50, 15, 'strip',  '2027-04-30', 'Treatment of anaerobic infections and protozoal diseases'),
  (6,  'Dexamethasone 4mg/mL',      'medicine', 'Corticosteroid', 'VetPharm',    '50 ml',     NULL,        'Fast anti-inflammatory relief for animals',  '/images/medicine-placeholder.svg', 280.00,  25,  8, 'vial',   '2027-07-31', 'Anti-inflammatory and immunosuppressive corticosteroid'),
  (7,  'Sulphadimidine Bolus',      'medicine', 'Antibiotic',     'AgroVet',     '10 bolus',  NULL,        'Oral bolus for coccidiosis relief',          '/images/medicine-placeholder.svg',  45.00, 120, 30, 'bolus',  '2027-02-28', 'Sulphonamide bolus for coccidiosis and bacterial infections'),
  (8,  'Albendazole 600mg Bolus',   'medicine', 'Antiparasitic',  'AgroVet',     '10 bolus',  NULL,        'Dewormer bolus for roundworms and flukes',   '/images/medicine-placeholder.svg',  60.00, 100, 25, 'bolus',  '2027-09-30', 'Wide-spectrum anthelmintic for roundworms and tapeworms'),
  (9,  'Oxytocin 10 IU Injection',  'medicine', 'Hormone',        'VetPharm',    '10 ml',     NULL,        'Supports livestock delivery and lactation',  '/images/medicine-placeholder.svg', 150.00,  35, 10, 'vial',   '2027-01-31', 'Hormone for induction of parturition and milk let-down'),
  (10, 'Calcium Borogluconate 25%', 'medicine', 'Mineral',        'NutriVet',    '450 ml',    NULL,        'IV calcium for dairy milk fever',            '/images/medicine-placeholder.svg', 320.00,  20,  8, 'bottle', '2027-10-31', 'IV calcium supplement for milk fever in dairy cattle'),
  (11, 'Enrofloxacin 100mg/mL',     'medicine', 'Antibiotic',     'MediCare Vet','100 ml',    NULL,        'Antibiotic for respiratory infections',      '/images/medicine-placeholder.svg', 560.00,  15,  5, 'vial',   '2028-01-31', 'Fluoroquinolone antibiotic for respiratory and urinary infections'),
  (12, 'Levamisole HCl 150mg',      'medicine', 'Antiparasitic',  'AgroVet',     '10 bolus',  NULL,        'Oral dewormer and immune booster',           '/images/medicine-placeholder.svg',  55.00,   8, 10, 'bolus',  '2027-06-30', 'Anthelmintic and immunomodulator for livestock'),

  -- Pet foods
  (13, 'Layer Starter Crumbles',    'pet_food', 'Grain/Feed',     'Pashu Aahar', '10 kg bag', 'Starter',     'Starter feed for young layers',              NULL, 1450.00, 25,  5, 'bag',    '2027-05-30', 'Balanced starter crumble for layer chicks aged 0-6 weeks'),
  (14, 'Layer Grower Pellets',      'pet_food', 'Grain/Feed',     'Pashu Aahar', '20 kg bag', 'Grower',      'Grower pellets for developing layers',       NULL, 2600.00, 20,  5, 'bag',    '2027-05-30', 'Nutritious grower pellets for pullets aged 7-18 weeks'),
  (15, 'Layer Finisher Mash',       'pet_food', 'Grain/Feed',     'Pashu Aahar', '20 kg bag', 'Layer',       'Daily feed for laying hens',                 NULL, 2550.00, 30,  6, 'bag',    '2027-06-30', 'Complete mash feed to support egg production in layers'),
  (16, 'Broiler Starter Feed',      'pet_food', 'Grain/Feed',     'Nepal Feed',  '10 kg bag', 'Starter',     'High protein broiler starter feed',          NULL, 1500.00, 18,  5, 'bag',    '2027-04-30', 'Protein-rich starter feed for broiler chicks'),
  (17, 'Cattle Dairy Meal',         'pet_food', 'Grain/Feed',     'Nepal Feed',  '25 kg bag', 'Maintenance', 'Nutritious meal for dairy cattle',           NULL, 3200.00, 15,  4, 'bag',    '2027-07-31', 'Energy and protein supplement for lactating dairy cattle and buffalo'),
  (18, 'Goat Nutri Pellets',        'pet_food', 'Dry Food',       'Pashu Aahar', '5 kg bag',  'Maintenance', 'Balanced pellets for healthy goats',         NULL,  850.00, 22,  5, 'bag',    '2027-08-31', 'Pelleted maintenance feed for goats and sheep'),
  (19, 'Puppy Growth Kibble',        'pet_food', 'Dry Food',       'Happy Paws',  '3 kg bag',  'Puppy',       'Nutritious kibble for growing puppies',      NULL, 1200.00, 16,  4, 'bag',    '2027-09-30', 'Complete dry food for puppies with balanced protein and minerals'),
  (20, 'Adult Dog Maintenance Feed', 'pet_food', 'Dry Food',       'Happy Paws',  '5 kg bag',  'Adult',       'Daily nutrition for adult dogs',             NULL, 1800.00, 14,  4, 'bag',    '2027-09-30', 'Balanced maintenance kibble for adult dogs'),
  (21, 'Cat Fish Wet Food',         'pet_food', 'Wet Food',       'Happy Paws',  '400 g can', 'Adult',       'Tasty fish meal for cats',                   NULL,  220.00, 40, 10, 'can',    '2027-03-31', 'Moist fish-based wet food for adult cats'),

  -- Other shop items
  (22, 'Stainless Steel Feeder Bowl','item',    'Feeder/Bowl',    'FarmEase',    '1 piece',   NULL,        'Durable bowl for daily feeding',             NULL,  350.00, 30,  5, 'piece',  NULL,         'Stainless steel feeding bowl suitable for multiple animals'),
  (23, 'Automatic Poultry Drinker',  'item',    'Feeder/Bowl',    'FarmEase',    '3 liter',   NULL,        'Clean water supply for poultry',             NULL,  480.00, 20,  5, 'piece',  NULL,         'Automatic gravity drinker for chickens and ducks'),
  (24, 'Livestock Dosing Syringe',   'item',    'Equipment',      'VetTools',    '20 ml',     NULL,        'Reusable syringe for livestock dosing',      NULL,  650.00, 12,  3, 'piece',  NULL,         'Reusable dosing syringe for oral and injectable administration in livestock'),
  (25, 'Animal Grooming Brush',      'item',    'Grooming',       'PetCare',     '1 piece',   NULL,        'Gentle brush for pet grooming',              NULL,  300.00, 18,  4, 'piece',  NULL,         'Soft grooming brush for dogs, cats, and horses');

-- -------------------------------------------------------
-- Product-to-animal mappings
-- -------------------------------------------------------
INSERT INTO product_animals (medicine_id, animal) VALUES
  -- Medicines
  (1,  'Cattle'), (1,  'Buffalo'), (1,  'Goat'), (1,  'Sheep'),
  (2,  'Cattle'), (2,  'Buffalo'), (2,  'Goat'), (2,  'Sheep'),
  (3,  'Cattle'), (3,  'Buffalo'), (3,  'Goat'), (3,  'Sheep'), (3, 'Pig'),
  (4,  'All Animals'),
  (5,  'Dog'), (5,  'Cat'), (5,  'Cattle'),
  (6,  'Cattle'), (6,  'Buffalo'), (6,  'Goat'), (6,  'Sheep'), (6, 'Dog'), (6, 'Cat'),
  (7,  'Cattle'), (7,  'Goat'), (7,  'Sheep'), (7,  'Poultry'),
  (8,  'Cattle'), (8,  'Buffalo'), (8,  'Goat'), (8,  'Sheep'),
  (9,  'Cattle'), (9,  'Buffalo'), (9,  'Goat'), (9,  'Sheep'),
  (10, 'Cattle'), (10, 'Buffalo'),
  (11, 'Cattle'), (11, 'Buffalo'), (11, 'Goat'), (11, 'Sheep'), (11, 'Dog'), (11, 'Cat'),
  (12, 'Cattle'), (12, 'Buffalo'), (12, 'Goat'), (12, 'Sheep'), (12, 'Pig'),

  -- Pet foods
  (13, 'Poultry'),
  (14, 'Poultry'),
  (15, 'Poultry'),
  (16, 'Poultry'),
  (17, 'Cattle'), (17, 'Buffalo'),
  (18, 'Goat'), (18, 'Sheep'),
  (19, 'Dog'),
  (20, 'Dog'),
  (21, 'Cat'),

  -- Items
  (22, 'All Animals'),
  (23, 'Poultry'), (23, 'Duck'),
  (24, 'Cattle'), (24, 'Buffalo'), (24, 'Goat'), (24, 'Sheep'),
  (25, 'Dog'), (25, 'Cat'), (25, 'Horse');

-- -------------------------------------------------------
-- Note on Users and Owners:
-- Do NOT seed real user accounts here.
-- The first Shop Owner account is created through the
-- /api/auth/register endpoint on initial system setup.
-- Consumers register publicly via /api/auth/register-consumer.
-- See README.md for instructions.
-- -------------------------------------------------------

-- -------------------------------------------------------
-- Default shop settings (single row)
-- -------------------------------------------------------
INSERT INTO shop_settings (
  id, shop_name, tagline, address, phone, email, opening_hours, footer_note, copyright_text,
  payment_methods, quick_links, support_links
) VALUES (
  1,
  'Veterinary Shop',
  'Trusted care for healthy animals',
  'Add your address in Settings',
  '',
  '',
  'Add opening hours in Settings',
  'Serving your community with quality veterinary products.',
  '© 2026 Veterinary Shop. All rights reserved.',
  JSON_ARRAY('Cash'),
  JSON_ARRAY(
    JSON_OBJECT('label', 'Products', 'path', '/medicines'),
    JSON_OBJECT('label', 'Daily Sales', 'path', '/sales/daily'),
    JSON_OBJECT('label', 'Stock', 'path', '/stock'),
    JSON_OBJECT('label', 'My Account', 'path', '/change-password')
  ),
  JSON_ARRAY(
    JSON_OBJECT('label', 'Dashboard', 'path', '/'),
    JSON_OBJECT('label', 'Sales & Billing', 'path', '/sales'),
    JSON_OBJECT('label', 'Product Catalog', 'path', '/catalog')
  )
);
