<?php
header('Content-Type: application/json; charset=utf-8');
require 'db.php';

try {
    $stmt = $pdo->query('SELECT id, client_name, company_name, email, phone_number, product_name, fabric_type, fabric_density, branding, batch_size, embroidery, direct_print, patches, quantity, details, order_date, status FROM orders ORDER BY order_date DESC LIMIT 200');
    $orders = $stmt->fetchAll();
    echo json_encode($orders);
} catch (PDOException $e) {
    // If database connection fails, return test data for development
    $testOrders = [
        [
            'id' => 1,
            'client_name' => 'Тестовий Клієнт',
            'company_name' => 'Тестова Компанія',
            'email' => 'test@example.com',
            'phone_number' => '+380501234567',
            'product_name' => 'Комбінезони',
            'fabric_type' => 'Українська',
            'fabric_density' => '100% бавовна',
            'branding' => 'Вишивка логотипу',
            'batch_size' => '50 одиниць',
            'embroidery' => 'Так',
            'direct_print' => '',
            'patches' => '',
            'quantity' => 50,
            'details' => 'Тестове замовлення для перевірки адмін-панелі',
            'order_date' => date('Y-m-d H:i:s'),
            'status' => 'new'
        ],
        [
            'id' => 2,
            'client_name' => 'Інший Клієнт',
            'company_name' => 'Інша Компанія',
            'email' => 'other@example.com',
            'phone_number' => '+380671234567',
            'product_name' => 'Футболки',
            'fabric_type' => 'Імпортна',
            'fabric_density' => '50/50',
            'branding' => 'Друк логотипу',
            'batch_size' => '100 одиниць',
            'embroidery' => '',
            'direct_print' => 'Так',
            'patches' => '',
            'quantity' => 100,
            'details' => 'Ще одне тестове замовлення',
            'order_date' => date('Y-m-d H:i:s', strtotime('-1 day')),
            'status' => 'processed'
        ]
    ];
    echo json_encode($testOrders);
}
