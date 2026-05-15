<?php
require 'db.php';
header('Content-Type: application/json; charset=utf-8');

try {
    $stmt = $pdo->query('SELECT COUNT(*) AS orders_count FROM orders');
    $count = $stmt->fetchColumn();
    echo json_encode([
        'success' => true,
        'message' => 'Підключення до бази даних працює.',
        'orders_count' => (int)$count
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Помилка запиту до бази даних.',
        'error' => $e->getMessage()
    ]);
}
