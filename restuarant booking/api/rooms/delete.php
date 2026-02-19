<?php
require_once '../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'admin') {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'ไม่มีสิทธิ์เข้าถึง']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$id = $data['id'] ?? null;

if (empty($id)) {
    echo json_encode(['success' => false, 'message' => 'กรุณาระบุ ID ห้อง']);
    exit;
}

// Cancel any active bookings for this room first
$stmt = $conn->prepare("UPDATE bookings SET status = 'cancelled' WHERE room_id = ? AND status IN ('pending', 'confirmed')");
$stmt->bind_param("i", $id);
$stmt->execute();
$cancelled = $stmt->affected_rows;

// Delete the room
$stmt = $conn->prepare("DELETE FROM rooms WHERE id = ?");
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    $msg = 'ลบห้องสำเร็จ';
    if ($cancelled > 0) {
        $msg .= " (ยกเลิกการจองที่เกี่ยวข้อง {$cancelled} รายการ)";
    }
    echo json_encode(['success' => true, 'message' => $msg]);
} else {
    echo json_encode(['success' => false, 'message' => 'เกิดข้อผิดพลาด']);
}
?>