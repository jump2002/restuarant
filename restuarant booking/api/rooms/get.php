<?php
require_once '../../config/db.php';

$id = $_GET['id'] ?? '';

if (empty($id)) {
    echo json_encode(['success' => false, 'message' => 'กรุณาระบุ ID ห้อง']);
    exit;
}

$stmt = $conn->prepare("SELECT * FROM rooms WHERE id = ?");
$stmt->bind_param("i", $id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode(['success' => false, 'message' => 'ไม่พบห้องที่ระบุ']);
    exit;
}

$room = $result->fetch_assoc();
echo json_encode(['success' => true, 'room' => $room]);
?>