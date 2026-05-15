-- MySQL Schema for Швейна фабрика "Українка"

CREATE DATABASE IF NOT EXISTS ukrainka_factory DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ukrainka_factory;

CREATE TABLE IF NOT EXISTS products (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(80) NOT NULL,
  price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  image_url VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS orders (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  client_name VARCHAR(120) NOT NULL,
  company_name VARCHAR(120) NULL,
  email VARCHAR(120) NULL,
  phone_number VARCHAR(30) NOT NULL,
  product_name VARCHAR(150) NOT NULL,
  size VARCHAR(60) NULL,
  fabric_type VARCHAR(100) NULL,
  fabric_density VARCHAR(100) NULL,
  branding VARCHAR(100) NULL,
  batch_size VARCHAR(100) NULL,
  embroidery VARCHAR(60) NULL,
  direct_print VARCHAR(60) NULL,
  patches VARCHAR(100) NULL,
  quantity INT UNSIGNED NOT NULL DEFAULT 1,
  details TEXT NULL,
  cart_items_json TEXT NULL,
  order_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status ENUM('new','processed') NOT NULL DEFAULT 'new',
  PRIMARY KEY (id),
  INDEX idx_order_date (order_date),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
