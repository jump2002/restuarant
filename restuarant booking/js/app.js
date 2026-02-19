// ============================================
// LUXURY RESTAURANT BOOKING - Core JavaScript
// ============================================

const API_BASE = '/restuarant%20booking/api';

// ============================================
// API Helper
// ============================================
async function apiCall(endpoint, method = 'GET', data = null) {
    const options = {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin'
    };
    if (data) options.body = JSON.stringify(data);

    try {
        const res = await fetch(`${API_BASE}${endpoint}`, options);
        return await res.json();
    } catch (err) {
        console.error('API Error:', err);
        return { success: false, message: 'เกิดข้อผิดพลาดในการเชื่อมต่อ' };
    }
}

// ============================================
// Toast Notification
// ============================================
function showToast(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const icons = {
        success: '✓',
        error: '✕',
        info: 'ℹ'
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span>${icons[type] || ''}</span> ${message}`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100px)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ============================================
// Auth State Management
// ============================================
let currentUser = null;

async function checkAuth() {
    const res = await apiCall('/auth/check_session.php');
    if (res.success && res.logged_in) {
        currentUser = res.user;
        updateNavAuth();
        return true;
    }
    currentUser = null;
    updateNavAuth();
    return false;
}

function updateNavAuth() {
    const navUser = document.querySelector('.nav-user');
    if (!navUser) return;

    if (currentUser) {
        navUser.innerHTML = `
            <span class="nav-user-name">👤 ${currentUser.name}</span>
            <a href="/restuarant%20booking/my-bookings.html" class="btn btn-outline btn-sm">การจองของฉัน</a>
            ${currentUser.role === 'admin' ? '<a href="/restuarant%20booking/admin/" class="btn btn-ghost btn-sm">🔧 Admin</a>' : ''}
            <button onclick="logout()" class="btn btn-ghost btn-sm">ออกจากระบบ</button>
        `;
    } else {
        navUser.innerHTML = `
            <a href="/restuarant%20booking/login.html" class="btn btn-outline btn-sm">เข้าสู่ระบบ</a>
            <a href="/restuarant%20booking/login.html?tab=register" class="btn btn-gold btn-sm">สมัครสมาชิก</a>
        `;
    }
}

async function logout() {
    await apiCall('/auth/logout.php');
    currentUser = null;
    showToast('ออกจากระบบสำเร็จ', 'info');
    setTimeout(() => {
        window.location.href = '/restuarant%20booking/';
    }, 500);
}

// ============================================
// Login / Register
// ============================================
function initAuthPage() {
    const tabs = document.querySelectorAll('.auth-tab');
    const forms = document.querySelectorAll('.auth-form');

    // Check URL params for tab
    const params = new URLSearchParams(window.location.search);
    if (params.get('tab') === 'register') {
        switchTab('register');
    }

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            switchTab(tab.dataset.tab);
        });
    });

    function switchTab(tabName) {
        tabs.forEach(t => t.classList.remove('active'));
        forms.forEach(f => f.classList.remove('active'));
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.getElementById(`${tabName}-form`).classList.add('active');
    }

    // Login form
    document.getElementById('login-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = e.target.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = 'กำลังเข้าสู่ระบบ...';

        const res = await apiCall('/auth/login.php', 'POST', {
            username: document.getElementById('login-username').value,
            password: document.getElementById('login-password').value
        });

        if (res.success) {
            showToast('เข้าสู่ระบบสำเร็จ! ยินดีต้อนรับ ' + res.user.name);
            if (res.user.role === 'admin') {
                window.location.href = '/restuarant%20booking/admin/';
            } else {
                window.location.href = '/restuarant%20booking/';
            }
        } else {
            showToast(res.message, 'error');
            btn.disabled = false;
            btn.textContent = 'เข้าสู่ระบบ';
        }
    });

    // Register form
    document.getElementById('register-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = e.target.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = 'กำลังสมัครสมาชิก...';

        const password = document.getElementById('reg-password').value;
        const confirm = document.getElementById('reg-confirm').value;

        if (password !== confirm) {
            showToast('รหัสผ่านไม่ตรงกัน', 'error');
            btn.disabled = false;
            btn.textContent = 'สมัครสมาชิก';
            return;
        }

        const res = await apiCall('/auth/register.php', 'POST', {
            name: document.getElementById('reg-name').value,
            username: document.getElementById('reg-username').value,
            phone: document.getElementById('reg-phone').value,
            password: password
        });

        if (res.success) {
            showToast('สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ');
            switchTab('login');
        } else {
            showToast(res.message, 'error');
        }
        btn.disabled = false;
        btn.textContent = 'สมัครสมาชิก';
    });
}

// ============================================
// Room Loading
// ============================================
async function loadRooms(search = '', capacity = '') {
    const grid = document.getElementById('room-grid');
    if (!grid) return;

    grid.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';

    let url = '/rooms/list.php?';
    if (search) url += `search=${encodeURIComponent(search)}&`;
    if (capacity) url += `capacity=${encodeURIComponent(capacity)}`;

    const res = await apiCall(url);

    if (res.success && res.rooms.length > 0) {
        grid.innerHTML = res.rooms.map((room, i) => `
            <div class="card animate-in animate-delay-${(i % 4) + 1}">
                <div class="card-image-wrapper">
                    <img src="${room.image || 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800'}" 
                         alt="${room.name}" class="card-image" 
                         onerror="this.src='https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800'">
                    <span class="card-badge">${room.status === 'available' ? '✨ ว่าง' : '🔒 ไม่ว่าง'}</span>
                </div>
                <div class="card-body">
                    <h3 class="card-title">${room.name}</h3>
                    <p class="card-desc">${room.description || ''}</p>
                    <div class="card-meta">
                        <div>
                            <div class="card-price">฿${Number(room.price).toLocaleString()} <small>/ ครั้ง</small></div>
                        </div>
                        <div class="card-capacity">👥 ${room.capacity} คน</div>
                    </div>
                    <div style="margin-top: 1rem;">
                        ${room.status === 'available'
                ? `<button class="btn btn-gold" style="width:100%" onclick="openBookingModal(${room.id}, '${room.name.replace(/'/g, "\\'")}', ${room.price}, ${room.capacity})">จองห้องนี้</button>`
                : `<button class="btn btn-ghost" style="width:100%" disabled>ไม่พร้อมให้บริการ</button>`
            }
                    </div>
                </div>
            </div>
        `).join('');
    } else {
        grid.innerHTML = `
            <div class="empty-state" style="grid-column: 1/-1;">
                <div class="icon">🔍</div>
                <h3>ไม่พบห้องที่ตรงกับเงื่อนไข</h3>
                <p>ลองค้นหาด้วยคำอื่น หรือดูห้องทั้งหมด</p>
                <button class="btn btn-outline" onclick="loadRooms()">ดูห้องทั้งหมด</button>
            </div>
        `;
    }
}

// ============================================
// Booking Modal
// ============================================
function openBookingModal(roomId, roomName, price, capacity) {
    if (!currentUser) {
        showToast('กรุณาเข้าสู่ระบบก่อนจองห้อง', 'error');
        setTimeout(() => {
            window.location.href = '/restuarant%20booking/login.html';
        }, 1000);
        return;
    }

    const modal = document.getElementById('booking-modal');
    if (!modal) return;

    document.getElementById('modal-room-name').textContent = roomName;
    document.getElementById('modal-room-price').textContent = `฿${Number(price).toLocaleString()}`;
    document.getElementById('booking-room-id').value = roomId;
    document.getElementById('booking-guests').max = capacity;
    document.getElementById('booking-guests').placeholder = `สูงสุด ${capacity} คน`;

    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('booking-date').min = today;

    modal.classList.add('active');
}

function closeBookingModal() {
    const modal = document.getElementById('booking-modal');
    if (modal) modal.classList.remove('active');
}

async function submitBooking(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'กำลังจอง...';

    const res = await apiCall('/bookings/create.php', 'POST', {
        room_id: document.getElementById('booking-room-id').value,
        booking_date: document.getElementById('booking-date').value,
        booking_time: document.getElementById('booking-time').value,
        guests: document.getElementById('booking-guests').value,
        notes: document.getElementById('booking-notes').value
    });

    if (res.success) {
        showToast(res.message);
        closeBookingModal();
        setTimeout(() => {
            window.location.href = '/restuarant%20booking/my-bookings.html';
        }, 1000);
    } else {
        showToast(res.message, 'error');
    }

    btn.disabled = false;
    btn.textContent = 'ยืนยันการจอง';
}

// ============================================
// My Bookings
// ============================================
async function loadMyBookings() {
    const container = document.getElementById('my-bookings-list');
    if (!container) return;

    container.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';

    const res = await apiCall('/bookings/my_bookings.php');

    if (res.success && res.bookings.length > 0) {
        container.innerHTML = res.bookings.map(b => {
            const statusText = { pending: 'รอยืนยัน', confirmed: 'ยืนยันแล้ว', cancelled: 'ยกเลิก', completed: 'เสร็จสิ้น' };
            const statusIcon = { pending: '⏳', confirmed: '✅', cancelled: '❌', completed: '🏆' };
            const canCancel = b.status === 'pending' || b.status === 'confirmed';

            return `
                <div class="booking-card animate-in">
                    <img src="${b.room_image || 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800'}" 
                         alt="${b.room_name}" class="booking-card-image"
                         onerror="this.src='https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800'">
                    <div class="booking-card-info">
                        <h3 class="booking-card-title">${b.room_name}</h3>
                        <div class="booking-card-details">
                            <span>📅 ${formatDate(b.booking_date)}</span>
                            <span>🕐 ${b.booking_time.substring(0, 5)} น.</span>
                            <span>👥 ${b.guests} คน</span>
                        </div>
                        ${b.notes ? `<p style="font-size:0.8rem;color:var(--text-muted);margin-bottom:0.5rem">📝 ${b.notes}</p>` : ''}
                        <span class="status-badge status-${b.status}">${statusIcon[b.status]} ${statusText[b.status]}</span>
                    </div>
                    <div style="text-align:right;display:flex;flex-direction:column;align-items:flex-end;gap:0.5rem">
                        <div class="booking-card-price">฿${Number(b.total_price).toLocaleString()}</div>
                        <small style="color:var(--text-muted);font-size:0.75rem">${formatDate(b.created_at)}</small>
                        ${canCancel ? `<button class="btn btn-danger btn-sm" onclick="cancelBooking(${b.id}, '${b.room_name.replace(/'/g, "\\'")}')">❌ ยกเลิกการจอง</button>` : ''}
                    </div>
                </div>
            `;
        }).join('');
    } else {
        container.innerHTML = `
            <div class="empty-state">
                <div class="icon">📋</div>
                <h3>ยังไม่มีการจอง</h3>
                <p>เริ่มต้นค้นหาและจองห้องอาหารสุดหรูของเราได้เลย!</p>
                <a href="/restuarant%20booking/rooms.html" class="btn btn-gold">ค้นหาห้องอาหาร</a>
            </div>
        `;
    }
}

async function cancelBooking(id, roomName) {
    if (!confirm(`ต้องการยกเลิกการจองห้อง "${roomName}" หรือไม่?`)) return;
    const res = await apiCall('/bookings/cancel.php', 'POST', { id });
    if (res.success) {
        showToast(res.message);
        loadMyBookings();
    } else {
        showToast(res.message, 'error');
    }
}

// ============================================
// Helpers
// ============================================
function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
}

function formatCurrency(num) {
    return '฿' + Number(num).toLocaleString();
}

// ============================================
// Navbar scroll effect & hamburger
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    // Navbar scroll
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            navbar.classList.toggle('scrolled', window.scrollY > 50);
        });
    }

    // Hamburger menu
    const hamburger = document.querySelector('.nav-hamburger');
    const navLinks = document.querySelector('.nav-links');
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }

    // Check auth on page load
    checkAuth();
});
