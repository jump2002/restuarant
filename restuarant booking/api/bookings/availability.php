<?php
require_once '../../config/db.php';

$room_id = intval($_GET['room_id'] ?? 0);
$month = intval($_GET['month'] ?? date('n'));
$year = intval($_GET['year'] ?? date('Y'));

if ($room_id <= 0) {
    echo json_encode(['success' => false, 'message' => 'กรุณาระบุห้อง']);
    exit;
}

// Get all active bookings for this room in the given month
$start_date = sprintf('%04d-%02d-01', $year, $month);
$end_date = date('Y-m-t', strtotime($start_date));

$stmt = $conn->prepare("
    SELECT booking_date, booking_time 
    FROM bookings 
    WHERE room_id = ? 
      AND booking_date BETWEEN ? AND ? 
      AND status IN ('pending', 'confirmed')
    ORDER BY booking_date, booking_time
");
$stmt->bind_param("iss", $room_id, $start_date, $end_date);
$stmt->execute();
$result = $stmt->get_result();

$booked = [];
while ($row = $result->fetch_assoc()) {
    $date = $row['booking_date'];
    if (!isset($booked[$date])) {
        $booked[$date] = [];
    }
    $booked[$date][] = $row['booking_time'];
}

echo json_encode([
    'success' => true,
    'room_id' => $room_id,
    'month' => $month,
    'year' => $year,
    'booked' => $booked
]);
?>