-- ============================================================
-- Migration 003: Generalize medicines into products + animals + daily sales support
-- Safe to re-run on MySQL 8.x (checks INFORMATION_SCHEMA before changes).
-- ============================================================

USE veterinary_shop_db;

-- 1) medicines.product_type
SET @col_exists := (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'medicines'
    AND COLUMN_NAME = 'product_type'
);
SET @sql := IF(
  @col_exists = 0,
  "ALTER TABLE medicines ADD COLUMN product_type ENUM('medicine','pet_food','item') NOT NULL DEFAULT 'medicine' COMMENT 'Product type: medicine, pet_food, or general item' AFTER name",
  "SELECT 'Column medicines.product_type already exists' AS message"
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 2) medicines.brand
SET @col_exists := (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'medicines'
    AND COLUMN_NAME = 'brand'
);
SET @sql := IF(
  @col_exists = 0,
  "ALTER TABLE medicines ADD COLUMN brand VARCHAR(100) NULL COMMENT 'Brand/manufacturer name' AFTER category",
  "SELECT 'Column medicines.brand already exists' AS message"
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 3) medicines.pack_size
SET @col_exists := (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'medicines'
    AND COLUMN_NAME = 'pack_size'
);
SET @sql := IF(
  @col_exists = 0,
  "ALTER TABLE medicines ADD COLUMN pack_size VARCHAR(50) NULL COMMENT 'Pack size, e.g. 1 kg, 20 kg bag' AFTER brand",
  "SELECT 'Column medicines.pack_size already exists' AS message"
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 4) medicines.food_type (pet_food only)
SET @col_exists := (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'medicines'
    AND COLUMN_NAME = 'food_type'
);
SET @sql := IF(
  @col_exists = 0,
  "ALTER TABLE medicines ADD COLUMN food_type VARCHAR(60) NULL COMMENT 'Food type for pet_food only (e.g. Starter, Grower, Layer)' AFTER pack_size",
  "SELECT 'Column medicines.food_type already exists' AS message"
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 5) product_animals table (many-to-many: product -> animals)
CREATE TABLE IF NOT EXISTS product_animals (
  medicine_id  INT          NOT NULL,
  animal       VARCHAR(40)  NOT NULL,
  PRIMARY KEY (medicine_id, animal),
  KEY idx_product_animals_animal (animal),
  CONSTRAINT fk_product_animals_medicine
    FOREIGN KEY (medicine_id) REFERENCES medicines (medicine_id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Animals each product is intended for';

-- 6) Index on medicines.product_type
SET @idx_exists := (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'medicines'
    AND INDEX_NAME = 'idx_medicine_product_type'
);
SET @sql := IF(
  @idx_exists = 0,
  "CREATE INDEX idx_medicine_product_type ON medicines (product_type)",
  "SELECT 'Index idx_medicine_product_type already exists' AS message"
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 7) Index on medicines.category (may already exist as idx_medicine_category)
SET @idx_exists := (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'medicines'
    AND INDEX_NAME = 'idx_medicine_category'
);
SET @sql := IF(
  @idx_exists = 0,
  "CREATE INDEX idx_medicine_category ON medicines (category)",
  "SELECT 'Index idx_medicine_category already exists' AS message"
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 8) Index on sales.sale_date (may already exist as idx_sale_date)
SET @idx_exists := (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'sales'
    AND INDEX_NAME = 'idx_sale_date'
);
SET @sql := IF(
  @idx_exists = 0,
  "CREATE INDEX idx_sale_date ON sales (sale_date)",
  "SELECT 'Index idx_sale_date already exists' AS message"
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 9) Ensure existing rows are marked as medicine (defensive)
UPDATE medicines SET product_type = 'medicine' WHERE product_type IS NULL OR product_type = '';
