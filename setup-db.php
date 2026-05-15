<?php
// Setup script for Швейна фабрика "Українка" database
// Run this once to create the database and tables

require 'db.php';

try {
    // Create database if it doesn't exist
    $pdo->exec("CREATE DATABASE IF NOT EXISTS ukrainka_factory DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    $pdo->exec("USE ukrainka_factory");

    // Create orders table
    $pdo->exec("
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    // Ensure embroidery column exists on existing installations
    $columnExists = $pdo->query("SHOW COLUMNS FROM orders LIKE 'embroidery'")->fetch();
    if (!$columnExists) {
        $pdo->exec("ALTER TABLE orders ADD COLUMN embroidery VARCHAR(60) NULL");
    }

    // Insert sample order
    $stmt = $pdo->prepare("
        INSERT INTO orders (client_name, company_name, phone_number, product_name, fabric_type, quantity, details, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE id=id
    ");
    $stmt->execute([
        'Тестовий Клієнт',
        'Тестова Компанія',
        '+380501234567',
        'Комбінезони',
        'Українська',
        10,
        'Тестове замовлення',
        'new'
    ]);

    echo "База даних створена успішно! Перевірте адмін-панель.";

} catch (PDOException $e) {
    http_response_code(500);
    echo "Помилка створення бази даних: " . $e->getMessage();
}
?>