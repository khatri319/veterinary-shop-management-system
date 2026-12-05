-- ============================================================
-- Migration 005: Animal groups + suitable_for + more sample products
-- Safe to re-run on MySQL 8.x.
-- - Converts individual animals to 3 groups: Mammals, Birds, Fish
-- - Adds medicines.suitable_for (optional note)
-- - Clears farm-login image from products
-- - Inserts additional pet foods/items/medicines (idempotent by name)
-- ============================================================

USE veterinary_shop_db;

-- 1) Add suitable_for column if missing
SET @col_exists := (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'medicines'
    AND COLUMN_NAME = 'suitable_for'
);
SET @sql := IF(
  @col_exists = 0,
  "ALTER TABLE medicines ADD COLUMN suitable_for VARCHAR(100) NULL COMMENT 'Optional plain-text note, e.g. Cattle, goat and sheep' AFTER short_description",
  "SELECT 'Column medicines.suitable_for already exists' AS message"
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 2) Convert existing product_animals to 3 groups (dedupe-safe)
-- 2a. "All Animals" -> all three groups
INSERT IGNORE INTO product_animals (medicine_id, animal)
SELECT medicine_id, 'Mammals' FROM product_animals WHERE animal = 'All Animals';
INSERT IGNORE INTO product_animals (medicine_id, animal)
SELECT medicine_id, 'Birds' FROM product_animals WHERE animal = 'All Animals';
INSERT IGNORE INTO product_animals (medicine_id, animal)
SELECT medicine_id, 'Fish' FROM product_animals WHERE animal = 'All Animals';
DELETE FROM product_animals WHERE animal = 'All Animals';

-- 2b. Mammal individuals -> Mammals
INSERT IGNORE INTO product_animals (medicine_id, animal)
SELECT medicine_id, 'Mammals' FROM product_animals
WHERE animal IN ('Cattle','Buffalo','Goat','Sheep','Pig','Horse','Dog','Cat','Rabbit');
DELETE FROM product_animals
WHERE animal IN ('Cattle','Buffalo','Goat','Sheep','Pig','Horse','Dog','Cat','Rabbit');

-- 2c. Bird individuals -> Birds
INSERT IGNORE INTO product_animals (medicine_id, animal)
SELECT medicine_id, 'Birds' FROM product_animals
WHERE animal IN ('Poultry','Duck');
DELETE FROM product_animals WHERE animal IN ('Poultry','Duck');

-- Fish stays as Fish (no-op)

-- 3) Clear farm-login image used as a product image (use placeholder in UI)
UPDATE medicines
SET image_url = NULL
WHERE image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%'
   OR image_url LIKE '%farm-login%';

-- 4) Insert additional medicines (Birds/Fish + a few general) - idempotent by name
INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Newcastle Disease Vaccine', 'medicine', 'Vaccine', 'Nepal Vet', '100 dose vial', NULL, 'Poultry Newcastle protection', 'Poultry and ducks', NULL, 850.00, 20, 5, 'vial', '2027-08-31',
'Newcastle disease vaccine for poultry flocks. Use as directed by a veterinarian and maintain cold chain.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Newcastle Disease Vaccine');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Poultry Dewormer Liquid', 'medicine', 'Dewormer', 'AgroVet', '100 ml bottle', NULL, 'Dewormer for poultry birds', 'Poultry, duck, pet birds', NULL, 320.00, 35, 8, 'bottle', '2027-05-31',
'Broad-use dewormer liquid for poultry and birds. Dose according to body weight and vet guidance.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Poultry Dewormer Liquid');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Fish Pond Antiseptic Solution', 'medicine', 'Antiparasitic', 'AquaCare', '500 ml bottle', NULL, 'Pond water antiseptic treatment', 'Food fish and pond fish', NULL, 450.00, 24, 6, 'bottle', '2028-01-31',
'Antiseptic solution for fish pond water management. Helps control external infections. Use recommended dilution.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Fish Pond Antiseptic Solution');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Ornamental Fish Medicine Drops', 'medicine', 'Antibiotic', 'AquaCare', '30 ml bottle', NULL, 'Treatment for aquarium fish', 'Ornamental aquarium fish', NULL, 280.00, 40, 10, 'bottle', '2027-11-30',
'Medicine drops for common ornamental fish infections. Suitable for small aquarium use as directed.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Ornamental Fish Medicine Drops');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Cattle & Goat Dewormer Bolus', 'medicine', 'Dewormer', 'VetNepal', '10 bolus strip', NULL, 'Dewormer bolus for livestock', 'Cattle, buffalo, goat, sheep', NULL, 260.00, 60, 15, 'strip', '2028-03-31',
'Dewormer bolus for common internal parasites in livestock. Give by mouth as per weight and vet advice.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Cattle & Goat Dewormer Bolus');

-- 5) Insert pet food products (>=12)
INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Dog Dry Food Adult', 'pet_food', 'Dry Food', 'PetPro', '10 kg bag', 'Adult', 'Complete adult dog nutrition', 'Adult dogs', NULL, 2850.00, 18, 4, 'bag', '2027-06-30',
'Balanced dry food for adult dogs. Supports daily energy and healthy coat.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Dog Dry Food Adult');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Dog Dry Food Puppy', 'pet_food', 'Dry Food', 'PetPro', '3 kg bag', 'Puppy', 'Growth food for puppies', 'Puppies', NULL, 1450.00, 22, 5, 'bag', '2027-05-31',
'Nutrient-rich puppy dry food for healthy growth and digestion.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Dog Dry Food Puppy');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Cat Dry Food Adult', 'pet_food', 'Dry Food', 'MeowMix', '2 kg bag', 'Adult', 'Crunchy adult cat food', 'Adult cats', NULL, 1250.00, 20, 5, 'bag', '2027-07-31',
'Complete dry food for adult cats with balanced protein and minerals.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Cat Dry Food Adult');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Cat Wet Food Pouch', 'pet_food', 'Wet Food', 'MeowMix', '85 g pouch', 'Adult', 'Tasty wet cat meal', 'Cats', NULL, 120.00, 80, 20, 'packet', '2027-02-28',
'Soft wet food pouch for cats. Serve as meal or mixer.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Cat Wet Food Pouch');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Dog Treats Biscuits', 'pet_food', 'Treats', 'PetPro', '500 g pack', 'All Stages', 'Crunchy training dog treats', 'Dogs', NULL, 450.00, 35, 8, 'packet', '2027-09-30',
'Crunchy biscuit treats for dogs. Useful for training rewards.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Dog Treats Biscuits');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Cattle Concentrate Feed', 'pet_food', 'Grain/Feed', 'Pashu Aahar', '25 kg bag', 'Maintenance', 'Energy feed for cattle', 'Cattle and buffalo', NULL, 1850.00, 30, 6, 'bag', '2027-04-30',
'Concentrate feed for dairy and working cattle. Supports milk and strength.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Cattle Concentrate Feed');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Goat & Sheep Feed Pellets', 'pet_food', 'Grain/Feed', 'Pashu Aahar', '20 kg bag', 'Maintenance', 'Pellet feed for goats sheep', 'Goat and sheep', NULL, 1650.00, 25, 5, 'bag', '2027-04-30',
'Nutritious pellet feed for goats and sheep for daily maintenance.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Goat & Sheep Feed Pellets');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Mineral Mixture Block', 'pet_food', 'Mineral Block', 'AgroVet', '2 kg block', 'All Stages', 'Licking mineral block livestock', 'Cattle, buffalo, goat, sheep', NULL, 320.00, 50, 10, 'piece', '2028-12-31',
'Mineral licking block for livestock to support minerals and salt intake.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Mineral Mixture Block');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Calf Starter Feed', 'pet_food', 'Grain/Feed', 'Pashu Aahar', '10 kg bag', 'Starter', 'Starter feed for calves', 'Calves', NULL, 1350.00, 20, 4, 'bag', '2027-03-31',
'Starter feed formulated for young calves to support early growth.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Calf Starter Feed');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Poultry Layer Feed', 'pet_food', 'Grain/Feed', 'Kukhura Feed', '50 kg bag', 'Layer', 'Layer feed for egg birds', 'Layer poultry', NULL, 2950.00, 15, 3, 'bag', '2027-02-28',
'Layer feed for egg-laying poultry with calcium support.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Poultry Layer Feed');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Broiler Starter Crumble', 'pet_food', 'Grain/Feed', 'Kukhura Feed', '25 kg bag', 'Starter', 'Starter crumble for broilers', 'Broiler chicks', NULL, 2100.00, 18, 4, 'bag', '2027-01-31',
'Starter crumble for broiler chicks for early growth stage.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Broiler Starter Crumble');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Broiler Grower Feed', 'pet_food', 'Grain/Feed', 'Kukhura Feed', '50 kg bag', 'Grower', 'Grower feed for broilers', 'Growing broilers', NULL, 2850.00, 14, 3, 'bag', '2027-01-31',
'Grower feed for broiler chickens during growth phase.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Broiler Grower Feed');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Broiler Finisher Feed', 'pet_food', 'Grain/Feed', 'Kukhura Feed', '50 kg bag', 'Grower', 'Finisher feed for broilers', 'Broiler finish stage', NULL, 2800.00, 14, 3, 'bag', '2027-01-31',
'Finisher feed for broilers before market age.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Broiler Finisher Feed');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Duck Grower Feed', 'pet_food', 'Grain/Feed', 'Kukhura Feed', '25 kg bag', 'Grower', 'Grower feed for ducks', 'Ducks', NULL, 2050.00, 12, 3, 'bag', '2027-03-31',
'Balanced grower feed for ducks in growing stage.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Duck Grower Feed');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Pet Bird Seed Mix', 'pet_food', 'Grain/Feed', 'BirdJoy', '1 kg pack', 'All Stages', 'Mixed seeds for pet birds', 'Parrots and pet birds', NULL, 450.00, 30, 8, 'packet', '2027-08-31',
'Seed mix for parrots and other pet birds. Store dry.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Pet Bird Seed Mix');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Fish Floating Pellets', 'pet_food', 'Dry Food', 'AquaFeed', '1 kg pack', 'All Stages', 'Floating pellets for fish', 'Pond and aquarium fish', NULL, 650.00, 28, 6, 'packet', '2027-06-30',
'Floating pellets for food fish and ornamental fish feeding.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Fish Floating Pellets');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Fish Starter Crumble', 'pet_food', 'Dry Food', 'AquaFeed', '500 g pack', 'Starter', 'Starter crumble for fry', 'Fish fry', NULL, 420.00, 24, 6, 'packet', '2027-05-31',
'Fine starter crumble for young fish fry.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Fish Starter Crumble');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Ornamental Fish Flakes', 'pet_food', 'Dry Food', 'AquaFeed', '100 g jar', 'All Stages', 'Flake food for aquarium fish', 'Ornamental fish', NULL, 250.00, 40, 10, 'bottle', '2027-09-30',
'Flake food for ornamental aquarium fish. Easy daily feeding.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Ornamental Fish Flakes');

-- 6) Insert item products (>=12)
INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Stainless Steel Feeder Bowl', 'item', 'Feeder/Bowl', 'FarmCare', '1 piece', NULL, 'Durable steel feeding bowl', 'Dogs, cats, small animals', NULL, 550.00, 25, 5, 'piece', NULL,
'Stainless steel feeder bowl, easy to clean and durable.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Stainless Steel Feeder Bowl');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Plastic Poultry Drinker', 'item', 'Feeder/Bowl', 'FarmCare', '3 litre', NULL, 'Water drinker for poultry', 'Poultry and ducks', NULL, 480.00, 20, 5, 'piece', NULL,
'Plastic poultry drinker for clean water supply in farm sheds.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Plastic Poultry Drinker');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Pet Water Bowl', 'item', 'Feeder/Bowl', 'PetPro', '1 piece', NULL, 'Non-slip pet water bowl', 'Dogs and cats', NULL, 350.00, 30, 6, 'piece', NULL,
'Non-slip water bowl for dogs and cats.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Pet Water Bowl');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Dog Collar Adjustable', 'item', 'Accessories', 'PetPro', 'Medium size', NULL, 'Adjustable collar for dogs', 'Dogs', NULL, 400.00, 35, 8, 'piece', NULL,
'Adjustable nylon dog collar with buckle.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Dog Collar Adjustable');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Dog Leash Nylon', 'item', 'Accessories', 'PetPro', '1.5 meter', NULL, 'Strong nylon dog leash', 'Dogs', NULL, 450.00, 30, 6, 'piece', NULL,
'Durable nylon leash for daily dog walking.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Dog Leash Nylon');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Cat Litter Tray', 'item', 'Accessories', 'PetPro', 'Medium tray', NULL, 'Easy-clean cat litter tray', 'Cats', NULL, 850.00, 15, 3, 'piece', NULL,
'Plastic cat litter tray, easy to clean and use indoors.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Cat Litter Tray');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Disposable Syringes 5ml', 'item', 'Equipment', 'MediVet', 'Pack of 10', NULL, 'Disposable syringes for dosing', 'Livestock and pets', NULL, 180.00, 60, 15, 'pack', NULL,
'Disposable 5ml syringes for veterinary dosing and care.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Disposable Syringes 5ml');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Digital Veterinary Thermometer', 'item', 'Equipment', 'MediVet', '1 piece', NULL, 'Digital thermometer for animals', 'Livestock and pets', NULL, 650.00, 20, 4, 'piece', NULL,
'Digital thermometer for quick temperature checks in animals.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Digital Veterinary Thermometer');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Examination Gloves Pack', 'item', 'Equipment', 'MediVet', 'Pack of 100', NULL, 'Disposable exam gloves pack', 'Farm and clinic use', NULL, 750.00, 25, 5, 'pack', NULL,
'Disposable examination gloves for safe handling and hygiene.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Examination Gloves Pack');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Pet Grooming Brush', 'item', 'Grooming', 'PetPro', '1 piece', NULL, 'Brush for pet coat care', 'Dogs and cats', NULL, 380.00, 28, 6, 'piece', NULL,
'Grooming brush for removing loose hair and keeping coat clean.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Pet Grooming Brush');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Bird Cage Medium', 'item', 'Bird Supplies', 'BirdJoy', 'Medium size', NULL, 'Metal cage for pet birds', 'Parrots and pet birds', NULL, 2200.00, 8, 2, 'piece', NULL,
'Medium metal bird cage suitable for parrots and pet birds.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Bird Cage Medium');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Aquarium Fish Net', 'item', 'Aquarium', 'AquaCare', '6 inch net', NULL, 'Soft net for aquarium fish', 'Ornamental fish', NULL, 150.00, 40, 10, 'piece', NULL,
'Soft aquarium net for safe handling of ornamental fish.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Aquarium Fish Net');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Aquarium Air Pump', 'item', 'Aquarium', 'AquaCare', 'Single outlet', NULL, 'Air pump for aquarium oxygen', 'Aquarium fish', NULL, 950.00, 12, 3, 'piece', NULL,
'Compact aquarium air pump to improve oxygen circulation.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Aquarium Air Pump');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Pet Nail Clipper', 'item', 'Grooming', 'PetPro', 'Small/medium', NULL, 'Nail clipper for pets', 'Dogs and cats', NULL, 320.00, 25, 5, 'piece', NULL,
'Pet nail clipper for safe trimming of dog and cat nails.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Pet Nail Clipper');

INSERT INTO medicines (name, product_type, category, brand, pack_size, food_type, short_description, suitable_for, image_url, unit_price, quantity, min_stock_level, unit, expiry_date, description)
SELECT 'Pet Shampoo Mild', 'item', 'Grooming', 'PetPro', '250 ml bottle', NULL, 'Mild shampoo for pets', 'Dogs and cats', NULL, 480.00, 30, 6, 'bottle', NULL,
'Mild pet shampoo for routine coat cleaning.'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM medicines WHERE name = 'Pet Shampoo Mild');

-- 7) Map animal groups for inserted products (idempotent)
-- Medicines
INSERT IGNORE INTO product_animals (medicine_id, animal)
SELECT medicine_id, 'Birds' FROM medicines WHERE name IN ('Newcastle Disease Vaccine','Poultry Dewormer Liquid');
INSERT IGNORE INTO product_animals (medicine_id, animal)
SELECT medicine_id, 'Fish' FROM medicines WHERE name IN ('Fish Pond Antiseptic Solution','Ornamental Fish Medicine Drops');
INSERT IGNORE INTO product_animals (medicine_id, animal)
SELECT medicine_id, 'Mammals' FROM medicines WHERE name IN ('Cattle & Goat Dewormer Bolus');

-- Pet foods
INSERT IGNORE INTO product_animals (medicine_id, animal)
SELECT medicine_id, 'Mammals' FROM medicines WHERE name IN (
  'Dog Dry Food Adult','Dog Dry Food Puppy','Cat Dry Food Adult','Cat Wet Food Pouch','Dog Treats Biscuits',
  'Cattle Concentrate Feed','Goat & Sheep Feed Pellets','Mineral Mixture Block','Calf Starter Feed'
);
INSERT IGNORE INTO product_animals (medicine_id, animal)
SELECT medicine_id, 'Birds' FROM medicines WHERE name IN (
  'Poultry Layer Feed','Broiler Starter Crumble','Broiler Grower Feed','Broiler Finisher Feed','Duck Grower Feed','Pet Bird Seed Mix'
);
INSERT IGNORE INTO product_animals (medicine_id, animal)
SELECT medicine_id, 'Fish' FROM medicines WHERE name IN (
  'Fish Floating Pellets','Fish Starter Crumble','Ornamental Fish Flakes'
);

-- Items
INSERT IGNORE INTO product_animals (medicine_id, animal)
SELECT medicine_id, 'Mammals' FROM medicines WHERE name IN (
  'Stainless Steel Feeder Bowl','Pet Water Bowl','Dog Collar Adjustable','Dog Leash Nylon','Cat Litter Tray',
  'Disposable Syringes 5ml','Digital Veterinary Thermometer','Examination Gloves Pack','Pet Grooming Brush','Pet Nail Clipper','Pet Shampoo Mild'
);
INSERT IGNORE INTO product_animals (medicine_id, animal)
SELECT medicine_id, 'Birds' FROM medicines WHERE name IN (
  'Plastic Poultry Drinker','Disposable Syringes 5ml','Digital Veterinary Thermometer','Examination Gloves Pack','Bird Cage Medium'
);
INSERT IGNORE INTO product_animals (medicine_id, animal)
SELECT medicine_id, 'Fish' FROM medicines WHERE name IN (
  'Aquarium Fish Net','Aquarium Air Pump'
);

-- 8) Ensure existing seed products have sensible group mappings after conversion
-- (conversion above already handled old values; this is a safety net for known names)
INSERT IGNORE INTO product_animals (medicine_id, animal)
SELECT medicine_id, 'Mammals' FROM medicines WHERE name IN ('Amoxicillin Vet Bolus','Ivermectin Injection 1%','Calcium + Vitamin D3 Oral','Albendazole Dewormer','Oxytetracycline LA','Meloxicam Vet Injection','Multivitamin Tonic');
INSERT IGNORE INTO product_animals (medicine_id, animal)
SELECT medicine_id, 'Birds' FROM medicines WHERE name IN ('Poultry Vitamin Premix');
INSERT IGNORE INTO product_animals (medicine_id, animal)
SELECT medicine_id, 'Fish' FROM medicines WHERE name IN ('Fish Pond Disinfectant');

-- 9) Verification counts
SELECT 'products_by_type' AS section, product_type, COUNT(*) AS total
FROM medicines
GROUP BY product_type
ORDER BY product_type;

SELECT 'products_by_group' AS section, pa.animal AS animal_group, COUNT(DISTINCT pa.medicine_id) AS total_products
FROM product_animals pa
GROUP BY pa.animal
ORDER BY pa.animal;

SELECT 'group_type_coverage' AS section, pa.animal AS animal_group, m.product_type, COUNT(DISTINCT m.medicine_id) AS total
FROM product_animals pa
JOIN medicines m ON m.medicine_id = pa.medicine_id
GROUP BY pa.animal, m.product_type
ORDER BY pa.animal, m.product_type;
