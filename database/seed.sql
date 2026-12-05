-- ============================================================
-- Veterinary Shop Management System - Sample Seed Data
-- Only safe, non-credential data is included.
-- Do NOT seed real passwords or API keys here.
-- Run after schema.sql on a fresh database.
-- ============================================================

USE veterinary_shop_db;

-- -------------------------------------------------------
-- Sample Products (medicines, pet foods, and shop items)
-- Animal groups used: Mammals, Birds, Fish.
-- -------------------------------------------------------
INSERT INTO medicines
  (medicine_id, name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
VALUES
  -- Medicines
  (1, 'Amoxicillin 250mg', 'medicine', 'Antibiotic', 'VetPharm', '10 strips', NULL, 'Broad-spectrum antibiotic for cattle', 'Cattle, goat and sheep', '/uploads/products/amoxicillin-250mg.png', 120.00,  80, 15, 'strip',  '2027-06-30', 'Broad-spectrum antibiotic for bacterial infections in animals'),
  (2, 'Ivermectin 1% Injectable', 'medicine', 'Antiparasitic', 'AgroVet', '100 ml', NULL, 'Parasite control for cattle and goats', 'Cattle, buffalo, goat, sheep', '/uploads/products/ivermectin-1-injectable.png', 350.00,  40, 10, 'vial',   '2027-03-31', 'Broad-spectrum antiparasitic for cattle, sheep, and goats'),
  (3, 'Oxytetracycline 200mg/mL', 'medicine', 'Antibiotic', 'VetPharm', '100 ml', NULL, 'Injectable antibiotic for livestock care', 'Cattle, buffalo, goat, pig', '/uploads/products/oxytetracycline-200mg-ml.png', 420.00,  30, 10, 'vial',   '2027-05-31', 'Injectable broad-spectrum antibiotic for livestock'),
  (4, 'Vitamins AD3E Injection', 'medicine', 'Vitamin', 'NutriVet', '100 ml', NULL, 'Growth and immunity vitamin booster', 'All animal groups', '/uploads/products/vitamins-ad3e-injection.png', 180.00,  60, 20, 'vial',   '2027-08-31', 'Fat-soluble vitamins for growth and immune support'),
  (5, 'Metronidazole 400mg', 'medicine', 'Antiprotozoal', 'MediCare Vet', '10 tablets', NULL, 'Treats protozoal and anaerobic infections', 'Dog, cat and cattle', '/uploads/products/metronidazole-400mg.png',  95.00,  50, 15, 'strip',  '2027-04-30', 'Treatment of anaerobic infections and protozoal diseases'),
  (6, 'Dexamethasone 4mg/mL', 'medicine', 'Corticosteroid', 'VetPharm', '50 ml', NULL, 'Fast anti-inflammatory relief for animals', 'Livestock and pets', '/uploads/products/dexamethasone-4mg-ml.png', 280.00,  25,  8, 'vial',   '2027-07-31', 'Anti-inflammatory and immunosuppressive corticosteroid'),
  (7, 'Sulphadimidine Bolus', 'medicine', 'Antibiotic', 'AgroVet', '10 bolus', NULL, 'Oral bolus for coccidiosis relief', 'Cattle, goat, sheep, poultry', '/uploads/products/sulphadimidine-bolus.png',  45.00, 120, 30, 'bolus',  '2027-02-28', 'Sulphonamide bolus for coccidiosis and bacterial infections'),
  (8, 'Albendazole 600mg Bolus', 'medicine', 'Antiparasitic', 'AgroVet', '10 bolus', NULL, 'Dewormer bolus for roundworms and flukes', 'Cattle, buffalo, goat, sheep', '/uploads/products/albendazole-600mg-bolus.png',  60.00, 100, 25, 'bolus',  '2027-09-30', 'Wide-spectrum anthelmintic for roundworms and tapeworms'),
  (9, 'Oxytocin 10 IU Injection', 'medicine', 'Hormone', 'VetPharm', '10 ml', NULL, 'Supports livestock delivery and lactation', 'Cattle, buffalo, goat, sheep', '/uploads/products/oxytocin-10-iu-injection.png', 150.00,  35, 10, 'vial',   '2027-01-31', 'Hormone for induction of parturition and milk let-down'),
  (10, 'Calcium Borogluconate 25%', 'medicine', 'Mineral', 'NutriVet', '450 ml', NULL, 'IV calcium for dairy milk fever', 'Cattle and buffalo', '/uploads/products/calcium-borogluconate-25.png', 320.00,  20,  8, 'bottle', '2027-10-31', 'IV calcium supplement for milk fever in dairy cattle'),
  (11, 'Enrofloxacin 100mg/mL', 'medicine', 'Antibiotic', 'MediCare Vet', '100 ml', NULL, 'Antibiotic for respiratory infections', 'Livestock and pets', '/uploads/products/enrofloxacin-100mg-ml.png', 560.00,  15,  5, 'vial',   '2028-01-31', 'Fluoroquinolone antibiotic for respiratory and urinary infections'),
  (12, 'Levamisole HCl 150mg', 'medicine', 'Antiparasitic', 'AgroVet', '10 bolus', NULL, 'Oral dewormer and immune booster', 'Cattle, goat, sheep, pig', '/uploads/products/levamisole-hcl-150mg.png',  55.00,   8, 10, 'bolus',  '2027-06-30', 'Anthelmintic and immunomodulator for livestock'),
  (13, 'Newcastle Disease Vaccine', 'medicine', 'Vaccine', 'Nepal Vet', '100 dose vial', NULL, 'Poultry Newcastle protection', 'Poultry and ducks', '/uploads/products/newcastle-disease-vaccine.png', 850.00,  20,  5, 'vial',   '2027-08-31', 'Newcastle disease vaccine for poultry flocks. Use as directed by a veterinarian and maintain cold chain.'),
  (14, 'Poultry Dewormer Liquid', 'medicine', 'Dewormer', 'AgroVet', '100 ml bottle', NULL, 'Dewormer for poultry birds', 'Poultry, duck, pet birds', '/uploads/products/poultry-dewormer-liquid.png', 320.00,  35,  8, 'bottle', '2027-05-31', 'Broad-use dewormer liquid for poultry and birds. Dose according to body weight and vet guidance.'),
  (15, 'Fish Pond Antiseptic Solution', 'medicine', 'Antiparasitic', 'AquaCare', '500 ml bottle', NULL, 'Pond water antiseptic treatment', 'Food fish and pond fish', '/uploads/products/fish-pond-antiseptic-solution.png', 450.00,  24,  6, 'bottle', '2028-01-31', 'Antiseptic solution for fish pond water management. Helps control external infections.'),
  (16, 'Ornamental Fish Medicine Drops', 'medicine', 'Antibiotic', 'AquaCare', '30 ml bottle', NULL, 'Treatment for aquarium fish', 'Ornamental aquarium fish', '/uploads/products/ornamental-fish-medicine-drops.png', 280.00,  40, 10, 'bottle', '2027-11-30', 'Medicine drops for common ornamental fish infections. Suitable for small aquarium use as directed.'),
  (17, 'Cattle & Goat Dewormer Bolus', 'medicine', 'Dewormer', 'VetNepal', '10 bolus strip', NULL, 'Dewormer bolus for livestock', 'Cattle, buffalo, goat, sheep', '/uploads/products/cattle-goat-dewormer-bolus.png', 260.00,  60, 15, 'strip',  '2028-03-31', 'Dewormer bolus for common internal parasites in livestock. Give by mouth as per weight and vet advice.'),
  (18, 'Poultry Vitamin Premix', 'medicine', 'Vitamin', 'NutriVet', '1 kg pack', NULL, 'Vitamin premix for poultry health', 'Poultry and ducks', '/uploads/products/poultry-vitamin-premix.png', 750.00,  30,  8, 'packet', '2027-12-31', 'Vitamin and mineral premix to support poultry growth and egg production.'),

  -- Pet foods
  (19, 'Dog Dry Food Adult', 'pet_food', 'Dry Food', 'PetPro', '10 kg bag', 'Adult', 'Complete adult dog nutrition', 'Adult dogs', '/uploads/products/dog-dry-food-adult.png', 2850.00, 18,  4, 'bag',    '2027-06-30', 'Balanced dry food for adult dogs. Supports daily energy and healthy coat.'),
  (20, 'Dog Dry Food Puppy', 'pet_food', 'Dry Food', 'PetPro', '3 kg bag', 'Puppy', 'Growth food for puppies', 'Puppies', '/uploads/products/dog-dry-food-puppy.png', 1450.00, 22,  5, 'bag',    '2027-05-31', 'Nutrient-rich puppy dry food for healthy growth and digestion.'),
  (21, 'Cat Dry Food Adult', 'pet_food', 'Dry Food', 'MeowMix', '2 kg bag', 'Adult', 'Crunchy adult cat food', 'Adult cats', '/uploads/products/cat-dry-food-adult.png', 1250.00, 20,  5, 'bag',    '2027-07-31', 'Complete dry food for adult cats with balanced protein and minerals.'),
  (22, 'Cat Wet Food Pouch', 'pet_food', 'Wet Food', 'MeowMix', '85 g pouch', 'Adult', 'Tasty wet cat meal', 'Cats', '/uploads/products/cat-wet-food-pouch.png',  120.00, 80, 20, 'packet', '2027-02-28', 'Soft wet food pouch for cats. Serve as meal or mixer.'),
  (23, 'Dog Treats Biscuits', 'pet_food', 'Treats', 'PetPro', '500 g pack', 'All Stages', 'Crunchy training dog treats', 'Dogs', '/uploads/products/dog-treats-biscuits.png',  450.00, 35,  8, 'packet', '2027-09-30', 'Crunchy biscuit treats for dogs. Useful for training rewards.'),
  (24, 'Cattle Concentrate Feed', 'pet_food', 'Grain/Feed', 'Pashu Aahar', '25 kg bag', 'Maintenance', 'Energy feed for cattle', 'Cattle and buffalo', '/uploads/products/cattle-concentrate-feed.png', 1850.00, 30,  6, 'bag',    '2027-04-30', 'Concentrate feed for dairy and working cattle. Supports milk and strength.'),
  (25, 'Goat & Sheep Feed Pellets', 'pet_food', 'Grain/Feed', 'Pashu Aahar', '20 kg bag', 'Maintenance', 'Pellet feed for goats sheep', 'Goat and sheep', '/uploads/products/goat-sheep-feed-pellets.png', 1650.00, 25,  5, 'bag',    '2027-04-30', 'Nutritious pellet feed for goats and sheep for daily maintenance.'),
  (26, 'Mineral Mixture Block', 'pet_food', 'Mineral Block', 'AgroVet', '2 kg block', 'All Stages', 'Licking mineral block livestock', 'Cattle, buffalo, goat, sheep', '/uploads/products/mineral-mixture-block.png',  320.00, 50, 10, 'piece',  '2028-12-31', 'Mineral licking block for livestock to support minerals and salt intake.'),
  (27, 'Calf Starter Feed', 'pet_food', 'Grain/Feed', 'Pashu Aahar', '10 kg bag', 'Starter', 'Starter feed for calves', 'Calves', '/uploads/products/calf-starter-feed.png', 1350.00, 20,  4, 'bag',    '2027-03-31', 'Starter feed formulated for young calves to support early growth.'),
  (28, 'Poultry Layer Feed', 'pet_food', 'Grain/Feed', 'Kukhura Feed', '50 kg bag', 'Layer', 'Layer feed for egg birds', 'Layer poultry', '/uploads/products/poultry-layer-feed.png', 2950.00, 15,  3, 'bag',    '2027-02-28', 'Layer feed for egg-laying poultry with calcium support.'),
  (29, 'Broiler Starter Crumble', 'pet_food', 'Grain/Feed', 'Kukhura Feed', '25 kg bag', 'Starter', 'Starter crumble for broilers', 'Broiler chicks', '/uploads/products/broiler-starter-crumble.png', 2100.00, 18,  4, 'bag',    '2027-01-31', 'Starter crumble for broiler chicks for early growth stage.'),
  (30, 'Broiler Grower Feed', 'pet_food', 'Grain/Feed', 'Kukhura Feed', '50 kg bag', 'Grower', 'Grower feed for broilers', 'Growing broilers', '/uploads/products/broiler-grower-feed.png', 2850.00, 14,  3, 'bag',    '2027-01-31', 'Grower feed for broiler chickens during growth phase.'),
  (31, 'Broiler Finisher Feed', 'pet_food', 'Grain/Feed', 'Kukhura Feed', '50 kg bag', 'Grower', 'Finisher feed for broilers', 'Broiler finish stage', '/uploads/products/broiler-finisher-feed.png', 2800.00, 14,  3, 'bag',    '2027-01-31', 'Finisher feed for broilers before market age.'),
  (32, 'Duck Grower Feed', 'pet_food', 'Grain/Feed', 'Kukhura Feed', '25 kg bag', 'Grower', 'Grower feed for ducks', 'Ducks', '/uploads/products/duck-grower-feed.png', 2050.00, 12,  3, 'bag',    '2027-03-31', 'Balanced grower feed for ducks in growing stage.'),
  (33, 'Pet Bird Seed Mix', 'pet_food', 'Grain/Feed', 'BirdJoy', '1 kg pack', 'All Stages', 'Mixed seeds for pet birds', 'Parrots and pet birds', '/uploads/products/pet-bird-seed-mix.png',  450.00, 30,  8, 'packet', '2027-08-31', 'Seed mix for parrots and other pet birds. Store dry.'),
  (34, 'Fish Floating Pellets', 'pet_food', 'Dry Food', 'AquaFeed', '1 kg pack', 'All Stages', 'Floating pellets for fish', 'Pond and aquarium fish', '/uploads/products/fish-floating-pellets.png',  650.00, 28,  6, 'packet', '2027-06-30', 'Floating pellets for food fish and ornamental fish feeding.'),
  (35, 'Fish Starter Crumble', 'pet_food', 'Dry Food', 'AquaFeed', '500 g pack', 'Starter', 'Starter crumble for fry', 'Fish fry', '/uploads/products/fish-starter-crumble.png',  420.00, 24,  6, 'packet', '2027-05-31', 'Fine starter crumble for young fish fry.'),
  (36, 'Ornamental Fish Flakes', 'pet_food', 'Dry Food', 'AquaFeed', '100 g jar', 'All Stages', 'Flake food for aquarium fish', 'Ornamental fish', '/uploads/products/ornamental-fish-flakes.png',  250.00, 40, 10, 'bottle', '2027-09-30', 'Flake food for ornamental aquarium fish. Easy daily feeding.'),

  -- Items
  (37, 'Stainless Steel Feeder Bowl', 'item', 'Feeder/Bowl', 'FarmCare', '1 piece', NULL, 'Durable steel feeding bowl', 'Dogs, cats, small animals', '/uploads/products/stainless-steel-feeder-bowl.png',  550.00, 25,  5, 'piece',  NULL,         'Stainless steel feeder bowl, easy to clean and durable.'),
  (38, 'Plastic Poultry Drinker', 'item', 'Feeder/Bowl', 'FarmCare', '3 litre', NULL, 'Water drinker for poultry', 'Poultry and ducks', '/uploads/products/plastic-poultry-drinker.png',  480.00, 20,  5, 'piece',  NULL,         'Plastic poultry drinker for clean water supply in farm sheds.'),
  (39, 'Pet Water Bowl', 'item', 'Feeder/Bowl', 'PetPro', '1 piece', NULL, 'Non-slip pet water bowl', 'Dogs and cats', '/uploads/products/pet-water-bowl.png',  350.00, 30,  6, 'piece',  NULL,         'Non-slip water bowl for dogs and cats.'),
  (40, 'Dog Collar Adjustable', 'item', 'Accessories', 'PetPro', 'Medium size', NULL, 'Adjustable collar for dogs', 'Dogs', '/uploads/products/dog-collar-adjustable.png',  400.00, 35,  8, 'piece',  NULL,         'Adjustable nylon dog collar with buckle.'),
  (41, 'Dog Leash Nylon', 'item', 'Accessories', 'PetPro', '1.5 meter', NULL, 'Strong nylon dog leash', 'Dogs', '/uploads/products/dog-leash-nylon.png',  450.00, 30,  6, 'piece',  NULL,         'Durable nylon leash for daily dog walking.'),
  (42, 'Cat Litter Tray', 'item', 'Accessories', 'PetPro', 'Medium tray', NULL, 'Easy-clean cat litter tray', 'Cats', '/uploads/products/cat-litter-tray.png',  850.00, 15,  3, 'piece',  NULL,         'Plastic cat litter tray, easy to clean and use indoors.'),
  (43, 'Disposable Syringes 5ml', 'item', 'Equipment', 'MediVet', 'Pack of 10', NULL, 'Disposable syringes for dosing', 'Livestock and pets', '/uploads/products/disposable-syringes-5ml.png',  180.00, 60, 15, 'pack',   NULL,         'Disposable 5ml syringes for veterinary dosing and care.'),
  (44, 'Digital Veterinary Thermometer', 'item', 'Equipment', 'MediVet', '1 piece', NULL, 'Digital thermometer for animals', 'Livestock and pets', '/uploads/products/digital-veterinary-thermometer.png',  650.00, 20,  4, 'piece',  NULL,         'Digital thermometer for quick temperature checks in animals.'),
  (45, 'Examination Gloves Pack', 'item', 'Equipment', 'MediVet', 'Pack of 100', NULL, 'Disposable exam gloves pack', 'Farm and clinic use', '/uploads/products/examination-gloves-pack.png',  750.00, 25,  5, 'pack',   NULL,         'Disposable examination gloves for safe handling and hygiene.'),
  (46, 'Pet Grooming Brush', 'item', 'Grooming', 'PetPro', '1 piece', NULL, 'Brush for pet coat care', 'Dogs and cats', '/uploads/products/pet-grooming-brush.png',  380.00, 28,  6, 'piece',  NULL,         'Grooming brush for removing loose hair and keeping coat clean.'),
  (47, 'Bird Cage Medium', 'item', 'Bird Supplies', 'BirdJoy', 'Medium size', NULL, 'Metal cage for pet birds', 'Parrots and pet birds', '/uploads/products/bird-cage-medium.png', 2200.00,  8,  2, 'piece',  NULL,         'Medium metal bird cage suitable for parrots and pet birds.'),
  (48, 'Aquarium Fish Net', 'item', 'Aquarium', 'AquaCare', '6 inch net', NULL, 'Soft net for aquarium fish', 'Ornamental fish', '/uploads/products/aquarium-fish-net.png',  150.00, 40, 10, 'piece',  NULL,         'Soft aquarium net for safe handling of ornamental fish.'),
  (49, 'Aquarium Air Pump', 'item', 'Aquarium', 'AquaCare', 'Single outlet', NULL, 'Air pump for aquarium oxygen', 'Aquarium fish', '/uploads/products/aquarium-air-pump.png',  950.00, 12,  3, 'piece',  NULL,         'Compact aquarium air pump to improve oxygen circulation.'),
  (50, 'Pet Nail Clipper', 'item', 'Grooming', 'PetPro', 'Small/medium', NULL, 'Nail clipper for pets', 'Dogs and cats', '/uploads/products/pet-nail-clipper.png',  320.00, 25,  5, 'piece',  NULL,         'Pet nail clipper for safe trimming of dog and cat nails.'),
  (51, 'Pet Shampoo Mild', 'item', 'Grooming', 'PetPro', '250 ml bottle', NULL, 'Mild shampoo for pets', 'Dogs and cats', '/uploads/products/pet-shampoo-mild.png',  480.00, 30,  6, 'bottle', NULL,         'Mild pet shampoo for routine coat cleaning.');

-- -------------------------------------------------------
-- Product-to-animal-group mappings (Mammals, Birds, Fish)
-- -------------------------------------------------------
INSERT INTO product_animals (medicine_id, animal) VALUES
  -- Medicines
  (1, 'Mammals'),
  (2, 'Mammals'),
  (3, 'Mammals'),
  (4, 'Mammals'), (4, 'Birds'), (4, 'Fish'),
  (5, 'Mammals'),
  (6, 'Mammals'),
  (7, 'Mammals'), (7, 'Birds'),
  (8, 'Mammals'),
  (9, 'Mammals'),
  (10, 'Mammals'),
  (11, 'Mammals'),
  (12, 'Mammals'),
  (13, 'Birds'),
  (14, 'Birds'),
  (15, 'Fish'),
  (16, 'Fish'),
  (17, 'Mammals'),
  (18, 'Birds'),

  -- Pet foods
  (19, 'Mammals'),
  (20, 'Mammals'),
  (21, 'Mammals'),
  (22, 'Mammals'),
  (23, 'Mammals'),
  (24, 'Mammals'),
  (25, 'Mammals'),
  (26, 'Mammals'),
  (27, 'Mammals'),
  (28, 'Birds'),
  (29, 'Birds'),
  (30, 'Birds'),
  (31, 'Birds'),
  (32, 'Birds'),
  (33, 'Birds'),
  (34, 'Fish'),
  (35, 'Fish'),
  (36, 'Fish'),

  -- Items
  (37, 'Mammals'),
  (38, 'Birds'),
  (39, 'Mammals'),
  (40, 'Mammals'),
  (41, 'Mammals'),
  (42, 'Mammals'),
  (43, 'Mammals'), (43, 'Birds'),
  (44, 'Mammals'), (44, 'Birds'),
  (45, 'Mammals'), (45, 'Birds'),
  (46, 'Mammals'),
  (47, 'Birds'),
  (48, 'Fish'),
  (49, 'Fish'),
  (50, 'Mammals'),
  (51, 'Mammals');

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
