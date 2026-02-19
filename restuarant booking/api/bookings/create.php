<?php
require_once '../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'กรุณาเข้าสู่ระบบก่อน']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

$room_id = intval($data['room_id'] ?? 0);
$booking_date = $data['booking_date'] ?? '';
$booking_time = $data['booking_time'] ?? '';
$guests = intval($data['guests'] ?? 0);
$notes = trim($data['notes'] ?? '');
$course_id = intval($data['course_id'] ?? 0);

if ($room_id <= 0 || empty($booking_date) || empty($booking_time) || $guests <= 0) {
    echo json_encode(['success' => false, 'message' => 'กรุณากรอกข้อมูลให้ครบถ้วน']);
    exit;
}

// Check room exists and is available
$stmt = $conn->prepare("SELECT * FROM rooms WHERE id = ? AND status = 'available'");
$stmt->bind_param("i", $room_id);
$stmt->execute();
$room = $stmt->get_result()->fetch_assoc();

if (!$room) {
    echo json_encode(['success' => false, 'message' => 'ห้องนี้ไม่พร้อมให้บริการ']);
    exit;
}

// Check capacity
if ($guests > $room['capacity']) {
    echo json_encode(['success' => false, 'message' => 'จำนวนคนเกินความจุของห้อง (สูงสุด ' . $room['capacity'] . ' คน)']);
    exit;
}

// Check if room is already booked for this date/time
$stmt = $conn->prepare("SELECT id FROM bookings WHERE room_id = ? AND booking_date = ? AND booking_time = ? AND status IN ('pending', 'confirmed')");
$stmt->bind_param("iss", $room_id, $booking_date, $booking_time);
$stmt->execute();
if ($stmt->get_result()->num_rows > 0) {
    echo json_encode(['success' => false, 'message' => 'ห้องนี้ถูกจองในวันและเวลานี้แล้ว']);
    exit;
}

// Calculate total price
$user_id = $_SESSION['user_id'];
$total_price = $room['price'];
$course_price = 0;

if ($course_id > 0) {
    // Validate course belongs to this room
    $stmt = $conn->prepare("SELECT cs.price_per_person FROM course_sets cs JOIN room_courses rc ON cs.id = rc.course_id WHERE cs.id = ? AND rc.room_id = ?");
    $stmt->bind_param("ii", $course_id, $room_id);
    $stmt->execute();
    $course = $stmt->get_result()->fetch_assoc();
    if (!$course) {
        echo json_encode(['success' => false, 'message' => 'คอร์สอาหารนี้ไม่พร้อมให้บริการสำหรับห้องนี้']);
        exit;
    }
    $course_price = $course['price_per_person'] * $guests;
    $total_price += $course_price;
}

$stmt = $conn->prepare("INSERT INTO bookings (user_id, room_id, booking_date, booking_time, guests, status, total_price, notes, course_id) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?)");
$cid = $course_id > 0 ? $course_id : null;
$stmt->bind_param("iissidsi", $user_id, $room_id, $booking_date, $booking_time, $guests, $total_price, $notes, $cid);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'จองห้องสำเร็จ! รอการยืนยันจากทางร้าน', 'booking_id' => $conn->insert_id]);
} else {
    echo json_encode(['success' => false, 'message' => 'เกิดข้อผิดพลาด กรุณาลองใหม่']);
}
?>