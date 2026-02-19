// ============================================
// ADMIN JavaScript - Maison Dorée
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
// Toast
// ============================================
function showToast(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    const icons = { success: '✓', error: '✕', info: 'ℹ' };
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
// Auth Check - Admin Only
// ============================================
async function checkAdminAuth() {
    const res = await apiCall('/auth/check_session.php');
    if (!res.success || !res.logged_in || res.user.role !== 'admin') {
        window.location.href = '/restuarant%20booking/login.html';
        return false;
    }
    document.getElementById('admin-name').textContent = res.user.name;
    return true;
}

async function adminLogout() {
    await apiCall('/auth/logout.php');
    showToast('ออกจากระบบสำเร็จ', 'info');
    setTimeout(() => {
        window.location.href = '/restuarant%20booking/login.html';
    }, 500);
}

// ============================================
// Dashboard Stats
// ============================================
async function loadDashboard() {
    const res = await apiCall('/bookings/all.php');
    if (res.success) {
        document.getElementById('stat-total').textContent = res.stats.total || 0;
        document.getElementById('stat-pending').textContent = res.stats.pending || 0;
        document.getElementById('stat-confirmed').textContent = res.stats.confirmed || 0;
        document.getElementById('stat-completed').textContent = res.stats.completed || 0;

        // Recent bookings
        const list = document.getElementById('recent-bookings');
        if (res.bookings.length > 0) {
            const recent = res.bookings.slice(0, 5);
            list.innerHTML = recent.map(b => {
                const statusText = { pending: 'รอยืนยัน', confirmed: 'ยืนยันแล้ว', cancelled: 'ยกเลิก', completed: 'เสร็จสิ้น' };
                return `
                    <tr>
                        <td>#${b.id}</td>
                        <td>${b.user_name}</td>
                        <td>${b.room_name}</td>
                        <td>${b.booking_date}</td>
                        <td>${b.booking_time.substring(0, 5)}</td>
                        <td><span class="status-badge status-${b.status}">${statusText[b.status]}</span></td>
                        <td>฿${Number(b.total_price).toLocaleString()}</td>
                    </tr>
                `;
            }).join('');
        } else {
            list.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:2rem;">ยังไม่มีการจอง</td></tr>';
        }
    }

    // Room count
    const roomRes = await apiCall('/rooms/list.php');
    if (roomRes.success) {
        document.getElementById('stat-rooms').textContent = roomRes.rooms.length;
    }
}

// ============================================
// Room Management
// ============================================
async function loadAdminRooms() {
    const tbody = document.getElementById('rooms-table-body');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:2rem;"><div class="spinner" style="margin:auto"></div></td></tr>';

    const res = await apiCall('/rooms/list.php');
    if (res.success && res.rooms.length > 0) {
        tbody.innerHTML = res.rooms.map(room => `
            <tr>
                <td>
                    <div class="room-info">
                        <img src="${room.image || 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=200'}" 
                             alt="${room.name}" class="room-thumb"
                             onerror="this.src='https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=200'">
                        <span>${room.name}</span>
                    </div>
                </td>
                <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${room.description || '-'}</td>
                <td>฿${Number(room.price).toLocaleString()}</td>
                <td>${room.capacity} คน</td>
                <td><span class="status-badge ${room.status === 'available' ? 'status-confirmed' : 'status-cancelled'}">${room.status === 'available' ? 'ว่าง' : 'ไม่ว่าง'}</span></td>
                <td>
                    <div class="table-actions">
                        <button class="btn btn-outline btn-sm" onclick='editRoom(${JSON.stringify(room)})'>✏️ แก้ไข</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteRoom(${room.id}, '${room.name.replace(/'/g, "\\'")}')">🗑️ ลบ</button>
                    </div>
                </td>
            </tr>
        `).join('');
    } else {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:2rem;">ยังไม่มีห้อง</td></tr>';
    }
}

function openRoomModal(isEdit = false) {
    const modal = document.getElementById('room-modal');
    modal.classList.add('active');
    if (!isEdit) {
        document.getElementById('room-modal-title').textContent = '✨ เพิ่มห้องใหม่';
        document.getElementById('room-form').reset();
        document.getElementById('room-id').value = '';
    }
}

function closeRoomModal() {
    document.getElementById('room-modal').classList.remove('active');
}

function editRoom(room) {
    document.getElementById('room-modal-title').textContent = '✏️ แก้ไขห้อง';
    document.getElementById('room-id').value = room.id;
    document.getElementById('room-name').value = room.name;
    document.getElementById('room-desc').value = room.description || '';
    document.getElementById('room-image').value = room.image || '';
    document.getElementById('room-price').value = room.price;
    document.getElementById('room-capacity').value = room.capacity;
    document.getElementById('room-status').value = room.status;
    openRoomModal(true);
}

async function saveRoom(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'กำลังบันทึก...';

    const data = {
        id: document.getElementById('room-id').value || null,
        name: document.getElementById('room-name').value,
        description: document.getElementById('room-desc').value,
        image: document.getElementById('room-image').value,
        price: document.getElementById('room-price').value,
        capacity: document.getElementById('room-capacity').value,
        status: document.getElementById('room-status').value
    };

    const res = await apiCall('/rooms/save.php', 'POST', data);
    if (res.success) {
        showToast(res.message);
        closeRoomModal();
        loadAdminRooms();
    } else {
        showToast(res.message, 'error');
    }
    btn.disabled = false;
    btn.textContent = 'บันทึก';
}

async function deleteRoom(id, name) {
    if (!confirm(`ต้องการลบห้อง "${name}" หรือไม่?`)) return;
    const res = await apiCall('/rooms/delete.php', 'POST', { id });
    if (res.success) {
        showToast(res.message);
        loadAdminRooms();
    } else {
        showToast(res.message, 'error');
    }
}

// ============================================
// Booking Management
// ============================================
async function loadAdminBookings(statusFilter = '') {
    const tbody = document.getElementById('bookings-table-body');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:2rem;"><div class="spinner" style="margin:auto"></div></td></tr>';

    let url = '/bookings/all.php';
    if (statusFilter) url += `?status=${statusFilter}`;

    const res = await apiCall(url);
    if (res.success) {
        // Update filter stats
        if (res.stats) {
            document.getElementById('filter-all-count').textContent = res.stats.total || 0;
            document.getElementById('filter-pending-count').textContent = res.stats.pending || 0;
            document.getElementById('filter-confirmed-count').textContent = res.stats.confirmed || 0;
            document.getElementById('filter-completed-count').textContent = res.stats.completed || 0;
            document.getElementById('filter-cancelled-count').textContent = res.stats.cancelled || 0;
        }

        if (res.bookings.length > 0) {
            const statusText = { pending: 'รอยืนยัน', confirmed: 'ยืนยันแล้ว', cancelled: 'ยกเลิก', completed: 'เสร็จสิ้น' };
            tbody.innerHTML = res.bookings.map(b => `
                <tr>
                    <td>#${b.id}</td>
                    <td>
                        <strong>${b.user_name}</strong><br>
                        <small style="color:var(--text-muted)">@${b.user_username}<br>📱 ${b.user_phone}</small>
                    </td>
                    <td>${b.room_name}</td>
                    <td>${b.booking_date}</td>
                    <td>${b.booking_time.substring(0, 5)} น.</td>
                    <td>${b.guests} คน</td>
                    <td><span class="status-badge status-${b.status}">${statusText[b.status]}</span></td>
                    <td>฿${Number(b.total_price).toLocaleString()}</td>
                    <td>
                        <select class="form-input" style="padding:0.4rem 0.6rem;font-size:0.8rem;min-width:120px" 
                                onchange="updateBookingStatus(${b.id}, this.value)">
                            <option value="pending" ${b.status === 'pending' ? 'selected' : ''}>⏳ รอยืนยัน</option>
                            <option value="confirmed" ${b.status === 'confirmed' ? 'selected' : ''}>✅ ยืนยัน</option>
                            <option value="completed" ${b.status === 'completed' ? 'selected' : ''}>🏆 เสร็จสิ้น</option>
                            <option value="cancelled" ${b.status === 'cancelled' ? 'selected' : ''}>❌ ยกเลิก</option>
                        </select>
                    </td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:var(--text-muted);padding:2rem;">ไม่พบรายการจอง</td></tr>';
        }
    }
}

async function updateBookingStatus(id, status) {
    const res = await apiCall('/bookings/update_status.php', 'POST', { id, status });
    if (res.success) {
        showToast(res.message);
    } else {
        showToast(res.message, 'error');
        loadAdminBookings(); // Reload to revert
    }
}

function filterBookings(status, btn) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    loadAdminBookings(status);
}

// ============================================
// Helpers
// ============================================
function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
}
