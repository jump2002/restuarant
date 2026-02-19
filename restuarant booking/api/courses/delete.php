<?php
require_once '../../config/db.php';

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
$id = intval($data['id'] ?? 0);

if ($id <= 0) {
    echo json_encode(['success' => false, 'message' => 'ไม่พบคอร์สอาหาร']);
    exit;
}

// Check if course is used in any active booking
$stmt = $conn->prepare("SELECT COUNT(*) as cnt FROM bookings WHERE course_id = ? AND status IN ('pending', 'confirmed')");
$stmt->bind_param("i", $id);
$stmt->execute();
$count = $stmt->get_result()->fetch_assoc()['cnt'];

if ($count > 0) {
    echo json_encode(['success' => false, 'message' => 'ไม่สามารถลบได้ คอร์สนี้ถูกใช้ในการจอง ' . $count . ' รายการที่ยังใช้งานอยู่']);
    exit;
}

// Delete room associations first, then the course
$conn->query("DELETE FROM room_courses WHERE course_id = $id");
$stmt = $conn->prepare("DELETE FROM course_sets WHERE id = ?");
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'ลบคอร์สอาหารสำเร็จ']);
} else {
    echo json_encode(['success' => false, 'message' => 'เกิดข้อผิดพลาด กรุณาลองใหม่']);
}
?>