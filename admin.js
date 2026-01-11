// 1. AUTH GUARD
if (localStorage.getItem('admin_auth') !== 'true') {
    window.location.href = 'login.html';
}

const API_BASE = 'http://localhost:8080/v1';
let currentRole = 'user';
let cachedData = [];

document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    fetchData();
});

function logout() {
    localStorage.removeItem('admin_auth');
    window.location.href = 'login.html';
}

async function fetchData() {
    const tbody = document.getElementById('tableBody');
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center">Loading records...</td></tr>';

    try {
        const res = await fetch(`${API_BASE}/users?role=${currentRole}`);
        const json = await res.json();
        cachedData = json.users || [];
        renderTable(cachedData);
    } catch (e) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:red">Error loading data.</td></tr>';
    }
}

function renderTable(data) {
    const tbody = document.getElementById('tableBody');
    tbody.innerHTML = data.map(u => `
        <tr>
            <td style="font-weight:700">${u.first_name} ${u.last_name}</td>
            <td>${u.phone_number}</td>
            <td>${u.email || '—'}</td>
            <td>${new Date(u.created_at).toLocaleDateString()}</td>
            <td><button class="view-btn" onclick="openDetail('${u.id}')">View Details</button></td>
        </tr>
    `).join('');
}

function switchTab(role) {
    currentRole = role;
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(`btn-${role}`).classList.add('active');
    document.getElementById('viewTitle').innerText = role === 'user' ? 'Passenger Management' : 'Driver Management';
    document.getElementById('viewSubtitle').innerText = `Viewing all registered ${role}s`;
    fetchData();
}

async function openDetail(id) {
    const overlay = document.getElementById('modalOverlay');
    const content = document.getElementById('modalContent');
    overlay.style.display = 'flex';
    content.innerHTML = '<h3>Loading details...</h3>';

    try {
        const res = await fetch(`${API_BASE}/user/${id}`);
        const json = await res.json();
        const u = json.data || json;

        content.innerHTML = `
            <div style="text-align:center; margin-bottom:20px;">
                <img src="${u.profile_photo || 'https://ui-avatars.com/api/?name=' + u.first_name}" style="width:80px; height:80px; border-radius:50%; border:3px solid #3b82f6;">
                <h2 style="margin:10px 0 0 0">${u.first_name} ${u.last_name}</h2>
                <span style="color:#64748b; font-size:0.8rem">ID: ${u.id}</span>
            </div>
            <div style="display:grid; grid-template-columns: 1fr 1fr; gap:15px; border-top:1px solid #eee; padding-top:20px;">
                <div><label style="color:#64748b; font-size:0.7rem; font-weight:800; display:block">PHONE</label> ${u.phone_number}</div>
                <div><label style="color:#64748b; font-size:0.7rem; font-weight:800; display:block">ROLE</label> ${u.role.toUpperCase()}</div>
                <div><label style="color:#64748b; font-size:0.7rem; font-weight:800; display:block">EMAIL</label> ${u.email || 'N/A'}</div>
                <div><label style="color:#64748b; font-size:0.7rem; font-weight:800; display:block">JOINED</label> ${new Date(u.created_at).toLocaleDateString()}</div>
            </div>
            <button class="view-btn" style="width:100%; margin-top:20px; background:#fb7185; color:white; border:none;" onclick="alert('Delete functionality coming soon')">Delete User</button>
        `;
    } catch (e) {
        content.innerHTML = 'Error loading user data.';
    }
}

function closeModal() { document.getElementById('modalOverlay').style.display = 'none'; }

function showSettings() {
    alert("System Settings: \n- Version: 1.0.0\n- Admin: +998907777777\n- Server: Localhost:8080");
}