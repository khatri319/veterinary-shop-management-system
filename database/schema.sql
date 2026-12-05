-- ============================================================
-- Veterinary Shop Management System — MySQL Database Schema
-- Student : Bhisma Narayan Khatri (25038637 / np05cp4s260051)
-- Project : SYP (Second Year Project) 2026-2027
-- Engine  : MySQL 8.0+   Character Set: utf8mb4
-- ============================================================

CREATE DATABASE IF NOT EXISTS veterinary_shop_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE veterinary_shop_db;

-- ============================================================
-- Table 1: users
-- Stores all system users (Shop Owner, Shop Staff, and Consumer).
-- Passwords are stored ONLY as bcrypt hashes (never plain text).
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  user_id        INT           NOT NULL AUTO_INCREMENT,
  name           VARCHAR(100)  NOT NULL,
  username       VARCHAR(50)   NOT NULL,
  email          VARCHAR(120)  NOT NULL,
  password_hash  VARCHAR(255)  NOT NULL COMMENT 'bcrypt hash — NEVER plain text',
  role           ENUM('shop_owner','shop_staff','consumer') NOT NULL DEFAULT 'consumer',
  is_active      TINYINT(1)    NOT NULL DEFAULT 1,
  created_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (user_id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email    (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='System users — Shop Owners, Shop Staff, and Consumers';

-- ============================================================
-- Table 2: revoked_tokens
-- Maintains a denylist of revoked JWT JTI values to enforce
-- secure logout and post-password-change token invalidation.
-- A scheduled event (or cron) should prune expired rows.
-- ============================================================
CREATE TABLE IF NOT EXISTS revoked_tokens (
  token_id    INT          NOT NULL AUTO_INCREMENT,
  jti         VARCHAR(100) NOT NULL COMMENT 'JWT ID claim (UUID)',
  user_id     INT          NOT NULL,
  revoked_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at  DATETIME     NOT NULL COMMENT 'Original JWT expiry — safe to delete after this',

  PRIMARY KEY (token_id),
  UNIQUE KEY uq_revoked_jti (jti),
  KEY idx_revoked_expires (expires_at),
  CONSTRAINT fk_revoked_user FOREIGN KEY (user_id)
    REFERENCES users (user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='JWT denylist for secure logout and password-change invalidation';

-- ============================================================
-- Table 3: medicines (product catalog)
-- Core product catalogue with real-time stock quantity.
-- Low-stock status is derived: quantity <= min_stock_level.
-- product_type generalizes the catalog to medicines, pet food, and other items.
-- ============================================================
CREATE TABLE IF NOT EXISTS medicines (
  medicine_id        INT             NOT NULL AUTO_INCREMENT,
  name               VARCHAR(120)    NOT NULL,
  product_type       ENUM('medicine','pet_food','item') NOT NULL DEFAULT 'medicine' COMMENT 'Product type: medicine, pet_food, or general item',
  category           VARCHAR(80)     NOT NULL COMMENT 'Category within the product type',
  brand              VARCHAR(100)    NULL     COMMENT 'Brand/manufacturer name',
  pack_size          VARCHAR(50)     NULL     COMMENT 'Pack size, e.g. 1 kg, 20 kg bag',
  food_type          VARCHAR(60)     NULL     COMMENT 'Food type for pet_food only (e.g. Starter, Grower, Layer)',
  short_description  VARCHAR(100)    NULL     COMMENT 'Concise one-line summary for cards',
  suitable_for       VARCHAR(100)    NULL     COMMENT 'Optional plain-text note, e.g. Cattle, goat and sheep (detail page)',
  image_url          VARCHAR(255)    NULL     COMMENT 'Uploaded product image path or placeholder',
  unit_price         DECIMAL(10,2)   NOT NULL,
  quantity           INT             NOT NULL DEFAULT 0  COMMENT 'Current available stock',
  min_stock_level    INT             NOT NULL DEFAULT 10 COMMENT 'Low-stock threshold trigger',
  unit               VARCHAR(30)     NOT NULL DEFAULT 'bottle' COMMENT 'bottle, strip, vial, tablet, bag, piece, etc.',
  expiry_date        DATE            NULL,
  description        TEXT            NULL,
  created_at         DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at         DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (medicine_id),
  KEY idx_medicine_name (name),
  KEY idx_medicine_category (category),
  KEY idx_medicine_product_type (product_type),
  CONSTRAINT chk_medicine_price    CHECK (unit_price > 0),
  CONSTRAINT chk_medicine_quantity CHECK (quantity >= 0),
  CONSTRAINT chk_medicine_minstock CHECK (min_stock_level >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Product catalogue (medicines, pet food, items) with live stock quantity';

-- ============================================================
-- Table 3b: product_animals (animal groups)
-- Maps each product to one or more target animal groups.
-- Groups used: Mammals, Birds, Fish.
-- ============================================================
CREATE TABLE IF NOT EXISTS product_animals (
  medicine_id  INT         NOT NULL,
  animal       VARCHAR(40) NOT NULL COMMENT 'Animal group: Mammals, Birds, or Fish',
  PRIMARY KEY (medicine_id, animal),
  KEY idx_product_animals_animal (animal),
  CONSTRAINT fk_product_animals_medicine
    FOREIGN KEY (medicine_id) REFERENCES medicines (medicine_id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Animal groups each product is intended for (Mammals/Birds/Fish)';

-- ============================================================
-- Table 4: sales
-- One row per customer transaction (bill). Line items are in
-- sale_items. Total is stored for fast reporting.
-- ============================================================
CREATE TABLE IF NOT EXISTS sales (
  sale_id        INT             NOT NULL AUTO_INCREMENT,
  bill_number    VARCHAR(30)     NOT NULL COMMENT 'Human-readable bill ref, e.g. VET-20261130-4871',
  user_id        INT             NOT NULL COMMENT 'Staff member who recorded the sale',
  customer_name  VARCHAR(120)    NOT NULL DEFAULT 'Walk-in Customer',
  payment_method VARCHAR(40)     NULL COMMENT 'Optional payment method (Cash/eSewa/Khalti/Other)',
  total_amount   DECIMAL(12,2)   NOT NULL COMMENT 'Sum of all line_total values',
  sale_date      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (sale_id),
  UNIQUE KEY uq_sale_bill_number (bill_number),
  KEY idx_sale_date (sale_date),
  CONSTRAINT fk_sale_user FOREIGN KEY (user_id)
    REFERENCES users (user_id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Customer sale / billing transaction header';

-- ============================================================
-- Table 5: sale_items
-- Individual medicine line items within a sale.
-- unit_price is captured at sale time (snapshot pricing).
-- line_total = quantity × unit_price  (server-computed).
-- ============================================================
CREATE TABLE IF NOT EXISTS sale_items (
  sale_item_id  INT           NOT NULL AUTO_INCREMENT,
  sale_id       INT           NOT NULL,
  medicine_id   INT           NOT NULL,
  quantity      INT           NOT NULL,
  unit_price    DECIMAL(10,2) NOT NULL COMMENT 'Price at time of sale (snapshot)',
  line_total    DECIMAL(12,2) NOT NULL COMMENT 'quantity × unit_price',

  PRIMARY KEY (sale_item_id),
  KEY idx_si_sale     (sale_id),
  KEY idx_si_medicine (medicine_id),
  CONSTRAINT fk_si_sale     FOREIGN KEY (sale_id)
    REFERENCES sales (sale_id) ON DELETE CASCADE,
  CONSTRAINT fk_si_medicine FOREIGN KEY (medicine_id)
    REFERENCES medicines (medicine_id) ON DELETE RESTRICT,
  CONSTRAINT chk_si_quantity   CHECK (quantity > 0),
  CONSTRAINT chk_si_unit_price CHECK (unit_price > 0),
  CONSTRAINT chk_si_line_total CHECK (line_total > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Individual medicine items within a sale transaction';

-- ============================================================
-- Table 6: stock_movements
-- Full audit trail for every inventory change:
--   RESTOCK   (+)  — manual restocking by Shop Owner
--   SALE      (-)  — automatic deduction linked to a sale
--   ADJUSTMENT     — manual correction (+/-)
-- ============================================================
CREATE TABLE IF NOT EXISTS stock_movements (
  movement_id        INT          NOT NULL AUTO_INCREMENT,
  medicine_id        INT          NOT NULL,
  user_id            INT          NOT NULL COMMENT 'User who triggered the movement',
  sale_id            INT          NULL     COMMENT 'Linked sale — NULL for RESTOCK / ADJUSTMENT',
  movement_type      ENUM('RESTOCK','SALE','ADJUSTMENT') NOT NULL,
  quantity_change    INT          NOT NULL COMMENT 'Positive = added, Negative = deducted',
  previous_quantity  INT          NOT NULL,
  new_quantity       INT          NOT NULL,
  reason             VARCHAR(255) NULL,
  created_at         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (movement_id),
  KEY idx_sm_medicine (medicine_id),
  KEY idx_sm_sale     (sale_id),
  KEY idx_sm_created  (created_at),
  CONSTRAINT fk_sm_medicine FOREIGN KEY (medicine_id)
    REFERENCES medicines (medicine_id) ON DELETE RESTRICT,
  CONSTRAINT fk_sm_user FOREIGN KEY (user_id)
    REFERENCES users (user_id) ON DELETE RESTRICT,
  CONSTRAINT fk_sm_sale FOREIGN KEY (sale_id)
    REFERENCES sales (sale_id) ON DELETE SET NULL,
  CONSTRAINT chk_sm_new_qty CHECK (new_quantity >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Complete inventory movement audit trail';

-- ============================================================
-- Table 7: shop_settings
-- Single-row shop/footer configuration (id = 1).
-- ============================================================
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

-- ============================================================
-- Table 8: cash_ledger
-- Daily cash ledger entries (opening/income/expense/deposit/withdrawal).
-- Sale income entries are auto-created inside the sale transaction.
-- ============================================================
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
