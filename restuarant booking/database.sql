-- ============================================
-- Restaurant Room Booking System - Database
-- ============================================

CREATE DATABASE IF NOT EXISTS restaurant_booking 
DEFAULT CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE restaurant_booking;

-- ============================================
-- Users Table
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    username VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================
-- Rooms Table
-- ============================================
CREATE TABLE IF NOT EXISTS rooms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    image VARCHAR(500) DEFAULT '',
    price DECIMAL(10,2) NOT NULL DEFAULT 0,
    capacity INT NOT NULL DEFAULT 2,
    status ENUM('available', 'unavailable') DEFAULT 'available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================
-- Bookings Table
-- ============================================
CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    room_id INT NOT NULL,
    booking_date DATE NOT NULL,
    booking_time TIME NOT NULL,
    guests INT NOT NULL DEFAULT 1,
    status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'pending',
    total_price DECIMAL(10,2) NOT NULL DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- Sample Data
-- ============================================

-- Admin account (password: 123456)
INSERT INTO users (name, username, phone, password, role) VALUES
('Administrator', 'admin', '0812345678', '$2y$10$eubo1K2zWV2LYM1rEpNVLuJ4MOcIDDq21pnFxbBIb5Idt4GB.sKLK', 'admin');

-- Sample customers (password: 123456)
INSERT INTO users (name, username, phone, password, role) VALUES
('สมชาย มั่งมี', 'somchai', '0891234567', '$2y$10$eubo1K2zWV2LYM1rEpNVLuJ4MOcIDDq21pnFxbBIb5Idt4GB.sKLK', 'user'),
('สุดา รุ่งเรือง', 'suda', '0867654321', '$2y$10$eubo1K2zWV2LYM1rEpNVLuJ4MOcIDDq21pnFxbBIb5Idt4GB.sKLK', 'user'),
('วิชัย ศรีสุข', 'wichai', '0845556677', '$2y$10$eubo1K2zWV2LYM1rEpNVLuJ4MOcIDDq21pnFxbBIb5Idt4GB.sKLK', 'user');

-- Sample rooms
INSERT INTO rooms (name, description, image, price, capacity, status) VALUES
('Royal Gold Suite', 'ห้องสวีทสุดหรู ตกแต่งด้วยทองคำ พร้อมวิวพาโนรามาเมืองกรุงเทพ เหมาะสำหรับงานเลี้ยงพิเศษ มาพร้อมบริการบัตเลอร์ส่วนตัว', 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800', 15000.00, 12, 'available'),
('Crystal Ballroom', 'ห้องบอลรูมคริสตัล ประดับด้วยแชนเดอเลียร์คริสตัลสุดอลังการ เหมาะสำหรับงานเลี้ยงใหญ่ พร้อมระบบเสียงเเละแสงครบครัน', 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800', 25000.00, 30, 'available'),
('Garden Terrace', 'ห้องระเบียงสวน ล้อมรอบด้วยสวนสไตล์ยุโรป บรรยากาศสุดโรแมนติก เหมาะสำหรับมื้ออาหารค่ำสุดพิเศษ', 'https://images.unsplash.com/photo-1550966871-3ed3cdb51f3a?w=800', 8000.00, 8, 'available'),
('Diamond Private Dining', 'ห้องอาหารส่วนตัวระดับไดมอนด์ สำหรับมื้ออาหารสุดเอ็กซ์คลูซีฟ ตกแต่งด้วยหินอ่อนเเละไม้สักทอง', 'https://images.unsplash.com/photo-1559329007-40df8a9345d8?w=800', 12000.00, 6, 'available'),
('Platinum Lounge', 'เลาจน์ระดับแพลทินัม บรรยากาศหรูหรา เหมาะสำหรับการประชุมหรือสังสรรค์กลุ่มเล็ก พร้อมบาร์เครื่องดื่มส่วนตัว', 'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=800', 10000.00, 10, 'available');

-- Sample bookings
INSERT INTO bookings (user_id, room_id, booking_date, booking_time, guests, status, total_price, notes) VALUES
(2, 1, '2026-02-20', '18:00:00', 8, 'confirmed', 15000.00, 'งานเลี้ยงวันเกิด ขอเค้กพิเศษ'),
(3, 3, '2026-02-22', '19:00:00', 4, 'pending', 8000.00, 'ดินเนอร์ครบรอบแต่งงาน'),
(4, 5, '2026-02-25', '12:00:00', 6, 'pending', 10000.00, 'ประชุมทีมงาน ต้องการโปรเจคเตอร์');
