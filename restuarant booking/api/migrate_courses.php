<?php
require_once '../config/db.php';

// Create course_sets table
$conn->query("
    CREATE TABLE IF NOT EXISTS course_sets (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        description TEXT,
        price_per_person DECIMAL(10,2) NOT NULL DEFAULT 0,
        min_guests INT DEFAULT 1,
        image VARCHAR(500) DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
");

// Create room_courses junction table
$conn->query("
    CREATE TABLE IF NOT EXISTS room_courses (
        room_id INT NOT NULL,
        course_id INT NOT NULL,
        PRIMARY KEY (room_id, course_id),
        FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
        FOREIGN KEY (course_id) REFERENCES course_sets(id) ON DELETE CASCADE
    ) ENGINE=InnoDB
");

// Add course_id to bookings table (nullable)
$conn->query("ALTER TABLE bookings ADD COLUMN course_id INT DEFAULT NULL AFTER notes");
// Don't add FK constraint to avoid issues if column already exists

// Insert sample course sets
$conn->query("DELETE FROM room_courses");
$conn->query("DELETE FROM course_sets");

$conn->query("
    INSERT INTO course_sets (id, name, description, price_per_person, min_guests, image) VALUES
    (1, '🥗 Lite Set', 'เซ็ตอาหารเบาๆ สำหรับมื้อกลางวัน\n• สลัดผักออร์แกนิคราดซอสงา\n• ซุปครีมเห็ดทรัฟเฟิล\n• สเต็กปลาแซลมอนย่าง หรือ พาสต้าซีฟู้ด\n• ไอศกรีมโฮมเมด', 800.00, 1, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'),
    (2, '🍽️ Classic Set', 'เซ็ตอาหารแบบฝรั่งเศสคลาสสิก\n• Amuse-bouche คำแรกจากเชฟ\n• สลัด Niçoise พร้อมทูน่าสด\n• ซุป Bouillabaisse สไตล์มาร์เซย์\n• เป็ดย่างซอสส้ม หรือ ซี่โครงเนื้อตุ๋น\n• Crème Brûlée\n• ชา หรือ กาแฟ', 1500.00, 2, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400'),
    (3, '👑 Royal Set', 'เซ็ตอาหารระดับ Royal สำหรับโอกาสพิเศษ\n• Canapé & Champagne ต้อนรับ\n• Foie Gras ฝรั่งเศสแท้\n• Lobster Bisque ซุปล็อบสเตอร์\n• Wagyu A5 Steak หรือ Rack of Lamb\n• Cheese Platter คัดสรร\n• Grand Dessert Platter\n• ไวน์แดง 1 ขวด/4 คน', 2500.00, 4, 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400'),
    (4, '🎊 Grand Gala Set', 'เซ็ตอาหารสุดอลังการ 8 คอร์ส สำหรับงานเลี้ยงใหญ่\n• Welcome Cocktail & Canapé Station\n• Amuse-bouche Trio\n• Tuna Tartare กับคาเวียร์\n• Truffle Soup en Croûte\n• Grilled Lobster Thermidor\n• Wagyu Beef Tenderloin\n• Artisan Cheese Selection\n• Grand Dessert Buffet\n• ไวน์ Pairing ตลอดมื้อ\n• Live Cooking Station', 3500.00, 8, 'https://images.unsplash.com/photo-1555244162-803834f70033?w=400')
");

// Link courses to rooms
// Get room IDs
$rooms = $conn->query("SELECT id, name, capacity FROM rooms ORDER BY id");
$roomData = [];
while ($r = $rooms->fetch_assoc()) {
    $roomData[] = $r;
}

foreach ($roomData as $room) {
    $rid = $room['id'];
    $cap = $room['capacity'];

    // All rooms get Lite and Classic
    $conn->query("INSERT INTO room_courses (room_id, course_id) VALUES ($rid, 1)");
    $conn->query("INSERT INTO room_courses (room_id, course_id) VALUES ($rid, 2)");

    // Premium rooms (capacity >= 6 or price >= 10000) get Royal Set
    if ($cap >= 6) {
        $conn->query("INSERT INTO room_courses (room_id, course_id) VALUES ($rid, 3)");
    }

    // Large rooms (capacity >= 20) get Grand Gala Set
    if ($cap >= 20) {
        $conn->query("INSERT INTO room_courses (room_id, course_id) VALUES ($rid, 4)");
    }
}

echo json_encode([
    'success' => true,
    'message' => 'Migration completed!',
    'rooms' => $roomData,
    'courses_inserted' => 4
]);
?>