<?php
require_once '../../config/db.php';

if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'admin') {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'ไม่มีสิทธิ์เข้าถึง']);
    exit;
}

$status_filter = $_GET['status'] ?? '';

$sql = "
    SELECT b.*, r.name as room_name, r.image as room_image, u.name as user_name, u.username as user_username, u.phone as user_phone,
           cs.name as course_name, cs.price_per_person as course_price
    FROM bookings b 
    JOIN rooms r ON b.room_id = r.id 
    JOIN users u ON b.user_id = u.id
    LEFT JOIN course_sets cs ON b.course_id = cs.id
";

$params = [];
$types = '';

if (!empty($status_filter)) {
    $sql .= " WHERE b.status = ?";
    $params[] = $status_filter;
    $types .= 's';
}

$sql .= " ORDER BY b.created_at DESC";

$stmt = $conn->prepare($sql);
if (!empty($params)) {
    $stmt->bind_param($types, ...$params);
}
$stmt->execute();
$result = $stmt->get_result();

$bookings = [];
while ($row = $result->fetch_assoc()) {
    $bookings[] = $row;
}

// Get stats
$stats = $conn->query("
    SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) as confirmed,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled
    FROM bookings
")->fetch_assoc();

echo json_encode(['success' => true, 'bookings' => $bookings, 'stats' => $stats]);
?>