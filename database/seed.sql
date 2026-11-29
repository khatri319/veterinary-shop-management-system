-- ============================================================
-- Veterinary Shop Management System — Sample Seed Data
-- Only safe, non-credential data is included.
-- Do NOT seed real passwords or API keys here.
-- ============================================================

USE veterinary_shop_db;

-- -------------------------------------------------------
-- Sample Veterinary Medicines (Nepal-relevant medicines)
-- -------------------------------------------------------
INSERT INTO medicines (name, category, unit_price, quantity, min_stock_level, unit, expiry_date, description) VALUES
  ('Amoxicillin 250mg',         'Antibiotic',    120.00,  80, 15, 'strip',  '2027-06-30', 'Broad-spectrum antibiotic for bacterial infections in animals'),
  ('Ivermectin 1% Injectable',  'Antiparasitic', 350.00,  40, 10, 'vial',   '2027-03-31', 'Broad-spectrum antiparasitic for cattle, sheep, and goats'),
  ('Oxytetracycline 200mg/mL',  'Antibiotic',    420.00,  30, 10, 'vial',   '2027-05-31', 'Injectable broad-spectrum antibiotic for livestock'),
  ('Vitamins AD3E Injection',   'Vitamin',       180.00,  60, 20, 'vial',   '2027-08-31', 'Fat-soluble vitamins for growth and immune support'),
  ('Metronidazole 400mg',       'Antiprotozoal', 95.00,   50, 15, 'strip',  '2027-04-30', 'Treatment of anaerobic infections and protozoal diseases'),
  ('Dexamethasone 4mg/mL',      'Corticosteroid',280.00,  25, 8,  'vial',   '2027-07-31', 'Anti-inflammatory and immunosuppressive corticosteroid'),
  ('Sulphadimidine Bolus',      'Antibiotic',    45.00,  120, 30, 'bolus',  '2027-02-28', 'Sulphonamide bolus for coccidiosis and bacterial infections'),
  ('Albendazole 600mg Bolus',   'Antiparasitic', 60.00,  100, 25, 'bolus',  '2027-09-30', 'Wide-spectrum anthelmintic for roundworms and tapeworms'),
  ('Oxytocin 10 IU Injection',  'Hormone',       150.00,  35, 10, 'vial',   '2027-01-31', 'Hormone for induction of parturition and milk let-down'),
  ('Calcium Borogluconate 25%', 'Mineral',       320.00,  20, 8,  'bottle', '2027-10-31', 'IV calcium supplement for milk fever in dairy cattle'),
  ('Enrofloxacin 100mg/mL',     'Antibiotic',    560.00,  15, 5,  'vial',   '2028-01-31', 'Fluoroquinolone antibiotic for respiratory and urinary infections'),
  ('Levamisole HCl 150mg',      'Antiparasitic', 55.00,   8,  10, 'bolus',  '2027-06-30', 'Anthelmintic and immunomodulator for livestock');

-- -------------------------------------------------------
-- Note on Users and Owners:
-- Do NOT seed real user accounts here.
-- The first Shop Owner account is created through the
-- /api/auth/register endpoint on initial system setup.
-- See README.md for instructions.
-- -------------------------------------------------------
