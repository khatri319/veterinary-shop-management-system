-- ============================================================
-- Migration 001: Add image_url and short_description to medicines
-- Compatible with MySQL 8.x for existing database installations.
-- ============================================================

USE veterinary_shop_db;

ALTER TABLE medicines
  ADD COLUMN short_description VARCHAR(100) NULL COMMENT 'Concise one-line summary for cards' AFTER category,
  ADD COLUMN image_url VARCHAR(255) NULL COMMENT 'Uploaded medicine image path or placeholder' AFTER short_description;
