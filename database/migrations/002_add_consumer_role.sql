-- ============================================================
-- Migration 002: Add 'consumer' role to users.role ENUM
-- Compatible with MySQL 8.x for existing database installations.
-- ============================================================

USE veterinary_shop_db;

ALTER TABLE users
  MODIFY COLUMN role ENUM('shop_owner','shop_staff','consumer') NOT NULL DEFAULT 'consumer';
