<?php
require_once '../../config/db.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'กรุณาเข้าสู่ระบบก่อน']);
    exit;
}

$user_id = $_SESSION['user_id'];

$stmt = $conn->prepare("
    SELECT b.*, r.name as room_name, r.image as room_image, r.capacity as room_capacity,
           cs.name as course_name, cs.price_per_person as course_price
    FROM bookings b 
    JOIN rooms r ON b.room_id = r.id 
    LEFT JOIN course_sets cs ON b.course_id = cs.id
    WHERE b.user_id = ? 
    ORDER BY b.created_at DESC
");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

$bookings = [];
while ($row = $result->fetch_assoc()) {
    $bookings[] = $row;
}

echo json_encode(['success' => true, 'bookings' => $bookings]);
?>