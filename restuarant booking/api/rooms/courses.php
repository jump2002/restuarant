<?php
require_once '../../config/db.php';

$room_id = intval($_GET['room_id'] ?? 0);

if ($room_id <= 0) {
    echo json_encode(['success' => false, 'message' => 'กรุณาระบุห้อง']);
    exit;
}

$stmt = $conn->prepare("
    SELECT cs.* 
    FROM course_sets cs
    JOIN room_courses rc ON cs.id = rc.course_id
    WHERE rc.room_id = ?
    ORDER BY cs.price_per_person ASC
");
$stmt->bind_param("i", $room_id);
$stmt->execute();
$result = $stmt->get_result();

$courses = [];
while ($row = $result->fetch_assoc()) {
    $courses[] = $row;
}

echo json_encode(['success' => true, 'courses' => $courses]);
?>