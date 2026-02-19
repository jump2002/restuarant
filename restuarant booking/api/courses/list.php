<?php
require_once '../../config/db.php';

if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'admin') {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'ไม่มีสิทธิ์เข้าถึง']);
    exit;
}

// Get all courses with their linked rooms
$result = $conn->query("
    SELECT cs.*, 
           GROUP_CONCAT(rc.room_id) as room_ids,
           GROUP_CONCAT(r.name SEPARATOR ', ') as room_names
    FROM course_sets cs
    LEFT JOIN room_courses rc ON cs.id = rc.course_id
    LEFT JOIN rooms r ON rc.room_id = r.id
    GROUP BY cs.id
    ORDER BY cs.price_per_person ASC
");

$courses = [];
while ($row = $result->fetch_assoc()) {
    $row['room_ids'] = $row['room_ids'] ? explode(',', $row['room_ids']) : [];
    $courses[] = $row;
}

// Get all rooms for room assignment dropdown
$rooms = [];
$rResult = $conn->query("SELECT id, name, capacity FROM rooms ORDER BY name");
while ($r = $rResult->fetch_assoc()) {
    $rooms[] = $r;
}

echo json_encode(['success' => true, 'courses' => $courses, 'rooms' => $rooms]);
?>