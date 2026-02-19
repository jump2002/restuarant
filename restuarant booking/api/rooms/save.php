<?php
require_once '../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

// Check admin
if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'admin') {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'ไม่มีสิทธิ์เข้าถึง']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

$id = $data['id'] ?? null;
$name = trim($data['name'] ?? '');
$description = trim($data['description'] ?? '');
$image = trim($data['image'] ?? '');
$price = floatval($data['price'] ?? 0);
$capacity = intval($data['capacity'] ?? 2);
$status = $data['status'] ?? 'available';

if (empty($name) || $price <= 0 || $capacity <= 0) {
    echo json_encode(['success' => false, 'message' => 'กรุณากรอกข้อมูลให้ครบถ้วน (ชื่อห้อง, ราคา, จำนวนคน)']);
    exit;
}

if ($id) {
    // Update
    $stmt = $conn->prepare("UPDATE rooms SET name=?, description=?, image=?, price=?, capacity=?, status=? WHERE id=?");
    $stmt->bind_param("ssssdsi", $name, $description, $image, $price, $capacity, $status, $id);
    $msg = 'แก้ไขห้องสำเร็จ';
} else {
    // Insert
    $stmt = $conn->prepare("INSERT INTO rooms (name, description, image, price, capacity, status) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("sssdis", $name, $description, $image, $price, $capacity, $status);
    $msg = 'เพิ่มห้องสำเร็จ';
}

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => $msg]);
} else {
    echo json_encode(['success' => false, 'message' => 'เกิดข้อผิดพลาด: ' . $conn->error]);
}
?>