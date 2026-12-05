-- ============================================================
-- Migration 006: Default generated product images
-- Safe to re-run. Only fills products missing a real image.
-- Never overwrites real uploaded photos.
-- ============================================================

USE veterinary_shop_db;

UPDATE medicines SET image_url='/uploads/products/oxytetracycline-200mg-ml.png'
WHERE name='Oxytetracycline 200mg/mL'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/vitamins-ad3e-injection.png'
WHERE name='Vitamins AD3E Injection'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/sulphadimidine-bolus.png'
WHERE name='Sulphadimidine Bolus'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/oxytocin-10-iu-injection.png'
WHERE name='Oxytocin 10 IU Injection'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/ivermectin-plus.png'
WHERE name='Ivermectin Plus'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/newcastle-disease-vaccine.png'
WHERE name='Newcastle Disease Vaccine'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/poultry-dewormer-liquid.png'
WHERE name='Poultry Dewormer Liquid'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/fish-pond-antiseptic-solution.png'
WHERE name='Fish Pond Antiseptic Solution'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/ornamental-fish-medicine-drops.png'
WHERE name='Ornamental Fish Medicine Drops'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/cattle-goat-dewormer-bolus.png'
WHERE name='Cattle & Goat Dewormer Bolus'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/dog-dry-food-adult.png'
WHERE name='Dog Dry Food Adult'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/dog-dry-food-puppy.png'
WHERE name='Dog Dry Food Puppy'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/cat-dry-food-adult.png'
WHERE name='Cat Dry Food Adult'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/cat-wet-food-pouch.png'
WHERE name='Cat Wet Food Pouch'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/dog-treats-biscuits.png'
WHERE name='Dog Treats Biscuits'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/cattle-concentrate-feed.png'
WHERE name='Cattle Concentrate Feed'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/goat-sheep-feed-pellets.png'
WHERE name='Goat & Sheep Feed Pellets'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/mineral-mixture-block.png'
WHERE name='Mineral Mixture Block'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/calf-starter-feed.png'
WHERE name='Calf Starter Feed'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/poultry-layer-feed.png'
WHERE name='Poultry Layer Feed'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/broiler-starter-crumble.png'
WHERE name='Broiler Starter Crumble'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/broiler-grower-feed.png'
WHERE name='Broiler Grower Feed'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/broiler-finisher-feed.png'
WHERE name='Broiler Finisher Feed'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/duck-grower-feed.png'
WHERE name='Duck Grower Feed'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/pet-bird-seed-mix.png'
WHERE name='Pet Bird Seed Mix'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/fish-floating-pellets.png'
WHERE name='Fish Floating Pellets'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/fish-starter-crumble.png'
WHERE name='Fish Starter Crumble'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/ornamental-fish-flakes.png'
WHERE name='Ornamental Fish Flakes'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/stainless-steel-feeder-bowl.png'
WHERE name='Stainless Steel Feeder Bowl'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/plastic-poultry-drinker.png'
WHERE name='Plastic Poultry Drinker'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/pet-water-bowl.png'
WHERE name='Pet Water Bowl'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/dog-collar-adjustable.png'
WHERE name='Dog Collar Adjustable'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/dog-leash-nylon.png'
WHERE name='Dog Leash Nylon'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/cat-litter-tray.png'
WHERE name='Cat Litter Tray'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/disposable-syringes-5ml.png'
WHERE name='Disposable Syringes 5ml'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/digital-veterinary-thermometer.png'
WHERE name='Digital Veterinary Thermometer'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/examination-gloves-pack.png'
WHERE name='Examination Gloves Pack'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/pet-grooming-brush.png'
WHERE name='Pet Grooming Brush'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/bird-cage-medium.png'
WHERE name='Bird Cage Medium'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/aquarium-fish-net.png'
WHERE name='Aquarium Fish Net'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/aquarium-air-pump.png'
WHERE name='Aquarium Air Pump'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/pet-nail-clipper.png'
WHERE name='Pet Nail Clipper'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

UPDATE medicines SET image_url='/uploads/products/pet-shampoo-mild.png'
WHERE name='Pet Shampoo Mild'
  AND (image_url IS NULL OR image_url='' OR image_url LIKE '%medicine-placeholder%' OR image_url LIKE '%farm-login%' OR image_url LIKE '%Veterinarian_at_Golden_Hour_Farm%');

-- Verification
SELECT product_type, COUNT(*) AS total,
       SUM(image_url IS NULL OR image_url = '') AS missing
FROM medicines GROUP BY product_type ORDER BY product_type;
