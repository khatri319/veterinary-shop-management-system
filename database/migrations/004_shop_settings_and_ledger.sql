-- ============================================================
-- Migration 004: Shop settings + cash ledger + sale payment method
-- Safe to re-run on MySQL 8.x (checks INFORMATION_SCHEMA before changes).
-- ============================================================

USE veterinary_shop_db;

-- 1) shop_settings table (single-row settings, id=1)
CREATE TABLE IF NOT EXISTS shop_settings (
  id               TINYINT       NOT NULL DEFAULT 1,
  shop_name        VARCHAR(120)  NOT NULL DEFAULT 'Veterinary Shop',
  tagline          VARCHAR(200)  NULL,
  address          VARCHAR(255)  NULL,
  phone            VARCHAR(40)   NULL,
  email            VARCHAR(120)  NULL,
  opening_hours    VARCHAR(120)  NULL,
  footer_note      VARCHAR(255)  NULL,
  copyright_text   VARCHAR(160)  NULL,
  payment_methods  JSON          NULL,
  quick_links      JSON          NULL,
  support_links    JSON          NULL,
  updated_at       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Single-row shop/footer settings';

-- Ensure default row exists
INSERT INTO shop_settings (
  id, shop_name, tagline, address, phone, email, opening_hours, footer_note, copyright_text,
  payment_methods, quick_links, support_links
)
SELECT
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
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM shop_settings WHERE id = 1);

-- 2) cash_ledger table
CREATE TABLE IF NOT EXISTS cash_ledger (
  entry_id        INT            NOT NULL AUTO_INCREMENT,
  entry_date      DATE           NOT NULL COMMENT 'Business date for the ledger entry',
  type            ENUM('opening','income','expense','deposit','withdrawal') NOT NULL,
  amount          DECIMAL(12,2)  NOT NULL,
  note            VARCHAR(255)   NULL,
  payment_method  VARCHAR(40)    NULL,
  reference_type  VARCHAR(30)    NULL COMMENT 'e.g. sale (auto-created entries)',
  reference_id    INT            NULL COMMENT 'Referenced record id (e.g. sale_id)',
  created_by      INT            NOT NULL,
  created_at      DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (entry_id),
  KEY idx_ledger_date (entry_date),
  KEY idx_ledger_type (type),
  KEY idx_ledger_reference (reference_type, reference_id),
  CONSTRAINT fk_ledger_user FOREIGN KEY (created_by)
    REFERENCES users (user_id) ON DELETE RESTRICT,
  CONSTRAINT chk_ledger_amount CHECK (amount >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Daily cash ledger (opening/income/expense/deposit/withdrawal)';

-- 3) sales.payment_method (optional)
SET @col_exists := (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'sales'
    AND COLUMN_NAME = 'payment_method'
);
SET @sql := IF(
  @col_exists = 0,
  "ALTER TABLE sales ADD COLUMN payment_method VARCHAR(40) NULL COMMENT 'Optional payment method (Cash/eSewa/Khalti/Other)' AFTER customer_name",
  "SELECT 'Column sales.payment_method already exists' AS message"
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 4) Index for sales.sale_date + payment_method lookups (date index already exists)
-- no-op: idx_sale_date already present from earlier migration/schema.