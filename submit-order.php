<?php
header('Content-Type: application/json; charset=utf-8');
require 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Метод не дозволений.']);
    exit;
}

$client_name = trim($_POST['client_name'] ?? '');
$company_name = trim($_POST['company_name'] ?? '');
$email = trim($_POST['email'] ?? '');
$phone_number = trim($_POST['phone_number'] ?? '');
$product_name = trim($_POST['product_name'] ?? '');
$fabric_type = trim($_POST['fabric_type'] ?? '');
$fabric_density = trim($_POST['fabric_density'] ?? '');
$branding = trim($_POST['branding'] ?? '');
$batch_size = trim($_POST['batch_size'] ?? '');
$embroidery = trim($_POST['embroidery'] ?? '');
$direct_print = trim($_POST['direct_print'] ?? '');
$patches = trim($_POST['patches'] ?? '');
$quantity = (int)($_POST['quantity'] ?? 0);
$details = trim($_POST['details'] ?? '');
$cart_items_json = trim($_POST['cart_items_json'] ?? '[]');
$status = 'new';

$phone_number = preg_replace('/[^\d\+]/', '', $phone_number);
$phonePattern = '/^\+380\d{9}$/';

if (!$client_name || !$product_name || $quantity < 1 || !preg_match($phonePattern, $phone_number)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Некоректні дані замовлення.']);
    exit;
}

if ($email && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Некоректна електронна пошта.']);
    exit;
}

try {
    $stmt = $pdo->prepare('INSERT INTO orders (client_name, company_name, email, phone_number, product_name, fabric_type, fabric_density, branding, batch_size, embroidery, direct_print, patches, quantity, details, cart_items_json, status) VALUES (:client_name, :company_name, :email, :phone_number, :product_name, :fabric_type, :fabric_density, :branding, :batch_size, :embroidery, :direct_print, :patches, :quantity, :details, :cart_items_json, :status)');
    $stmt->execute([
        ':client_name' => $client_name,
        ':company_name' => $company_name,
        ':email' => $email,
        ':phone_number' => $phone_number,
        ':product_name' => $product_name,
        ':fabric_type' => $fabric_type,
        ':fabric_density' => $fabric_density,
        ':branding' => $branding,
        ':batch_size' => $batch_size,
        ':embroidery' => $embroidery,
        ':direct_print' => $direct_print,
        ':patches' => $patches,
        ':quantity' => $quantity,
        ':details' => $details . "\n\nДеталі корзини: " . $cart_items_json,
        ':cart_items_json' => $cart_items_json,
        ':status' => $status
    ]);

    echo json_encode(['success' => true, 'order_id' => $pdo->lastInsertId()]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Помилка збереження замовлення.', 'error' => $e->getMessage()]);
}
?>
