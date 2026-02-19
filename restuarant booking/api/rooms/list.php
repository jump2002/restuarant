<?php
require_once '../../config/db.php';

$search = $_GET['search'] ?? '';
$capacity = $_GET['capacity'] ?? '';

$sql = "SELECT * FROM rooms WHERE 1=1";
$params = [];
$types = '';

if (!empty($search)) {
    $sql .= " AND (name LIKE ? OR description LIKE ?)";
    $searchTerm = "%$search%";
    $params[] = $searchTerm;
    $params[] = $searchTerm;
    $types .= 'ss';
}

if (!empty($capacity) && is_numeric($capacity)) {
    $sql .= " AND capacity >= ?";
    $params[] = (int) $capacity;
    $types .= 'i';
}

$sql .= " ORDER BY created_at DESC";

$stmt = $conn->prepare($sql);
if (!empty($params)) {
    $stmt->bind_param($types, ...$params);
}
$stmt->execute();
$result = $stmt->get_result();

$rooms = [];
while ($row = $result->fetch_assoc()) {
    $rooms[] = $row;
}

echo json_encode(['success' => true, 'rooms' => $rooms]);
?>