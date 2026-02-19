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
$name = trim($data['name'] ?? '');
$description = trim($data['description'] ?? '');
$price_per_person = floatval($data['price_per_person'] ?? 0);
$min_guests = intval($data['min_guests'] ?? 1);
$image = trim($data['image'] ?? '');
$room_ids = $data['room_ids'] ?? [];

if (empty($name) || $price_per_person <= 0) {
    echo json_encode(['success' => false, 'message' => 'กรุณากรอกชื่อและราคาให้ถูกต้อง']);
    exit;
}

if ($id > 0) {
    // Update existing
    $stmt = $conn->prepare("UPDATE course_sets SET name = ?, description = ?, price_per_person = ?, min_guests = ?, image = ? WHERE id = ?");
    $stmt->bind_param("ssdisi", $name, $description, $price_per_person, $min_guests, $image, $id);
    $stmt->execute();
    $msg = 'อัพเดทคอร์สอาหารสำเร็จ';
} else {
    // Insert new
    $stmt = $conn->prepare("INSERT INTO course_sets (name, description, price_per_person, min_guests, image) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("ssdis", $name, $description, $price_per_person, $min_guests, $image);
    $stmt->execute();
    $id = $conn->insert_id;
    $msg = 'เพิ่มคอร์สอาหารสำเร็จ';
}

// Update room assignments
$conn->query("DELETE FROM room_courses WHERE course_id = $id");
if (!empty($room_ids) && is_array($room_ids)) {
    $stmt = $conn->prepare("INSERT INTO room_courses (room_id, course_id) VALUES (?, ?)");
    foreach ($room_ids as $rid) {
        $rid = intval($rid);
        if ($rid > 0) {
            $stmt->bind_param("ii", $rid, $id);
            $stmt->execute();
        }
    }
}

echo json_encode(['success' => true, 'message' => $msg]);
?>