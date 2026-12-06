# Dokumen Serah Terima Teknis (Technical Handover)

**Proyek:** Sistem Informasi Manajemen Indekos **Wisma Tegar** (Web Admin & PWA Penghuni)

---

## 1. Tujuan Proyek & Fitur Utama

Membangun platform manajemen operasional indekos *end-to-end* yang memisahkan hak akses dan antarmuka secara ketat antara **Pengelola/Admin** (berbasis desktop/web) dan **Penghuni/Tenant** (berbasis *mobile-first* Progressive Web App).

### Fitur Utama yang Sudah Terimplementasi

* **Autentikasi & Otorisasi Terpusat:** Login berbasis Nomor HP/WhatsApp dan kata sandi menggunakan JWT (*JSON Web Token*) dengan pemisahan role mutlak (`admin` dan `tenant`).
* **Dashboard Admin (`client-admin`):**
* **Dashboard Overview:** Statistik *real-time* okupansi kamar, pendapatan bulanan terverifikasi, jumlah pembayaran *pending*, dan tiket pengaduan aktif.
* **Kelola Kamar (`/rooms`):** CRUD data kamar (`room_number`, `type`, `price`, `status`: `vacant`, `occupied`, `maintenance`).
* **Akun Penghuni (`/tenants`):** CRUD akun penghuni (`tenant`), pencarian nama/nomor HP, reset kata sandi, dan proteksi penghapusan jika masih memiliki kontrak aktif.
* **Penghuni & Sewa (`/leases`):** Penempatan penghuni ke kamar kosong (*check-in*) dan pengakhiran masa sewa (*check-out*) yang otomatis menyinkronkan status kamar.
* **Pembayaran (`/payments`):** Penerbitan tagihan sewa bulanan, pratinjau foto bukti transfer, serta persetujuan (`approved`) atau penolakan (`rejected`).
* **Tiket Pengaduan (`/complaints`):** Pemantauan keluhan fasilitas dan pembaruan status penanganan (`pending`, `in_progress`, `solved`).
* **Pengumuman (`/announcements`):** Penerbitan dan penghapusan papan informasi kos.


* **PWA Penghuni (`client-tenant`):**
* **Tagihan & Pembayaran (`/home`):** Informasi rekening kos (dengan fitur *copy* nomor rekening), daftar tagihan bulanan, kompresi gambar sisi klien (*HTML5 Canvas*), serta unggah foto bukti transfer.
* **Tiket Pengaduan (`/complaints`):** Pembuatan laporan kerusakan kamar aktif (otomatis terdeteksi dari kontrak aktif) beserta lampiran foto dan pelacakan status.
* **Info Kos (`/announcements`):** Daftar pengumuman terbaru dari pengelola.
* **Profil Hunian (`/profile`):** Detail informasi akun dan kamar aktif yang sedang ditempati.



---

## 2. Tech Stack, Versi, & Library

| Komponen | Teknologi / Library | Keterangan |
| --- | --- | --- |
| **Runtime & Backend** | Node.js (CommonJS), Express.js | REST API terpusat di port `5000`, limit payload JSON `5mb` untuk Base64 image. |
| **Database** | PostgreSQL (`pg` Pool) | Mendukung SSL untuk deployment cloud (`DATABASE_URL`). |
| **Keamanan Backend** | `jsonwebtoken`, `bcryptjs` / `bcrypt`, `cors`, `dotenv` | Middleware `verifyToken` & `verifyRole`, whitelist CORS via env `ALLOWED_ORIGINS`. |
| **Frontend Build Tool** | React (Vite) | Terbagi menjadi 2 SPA terpisah: `client-admin` (port `5173`) dan `client-tenant` (port `5174`). |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) | Pendekatan *modular CSS per page* menggunakan `@import "tailwindcss";` dan `@apply`. |
| **Routing & HTTP** | `react-router-dom`, `axios` | `BrowserRouter` dengan `ProtectedRoute` dan Axios request interceptor untuk header `Bearer <token>`. |
| **Ikon & PWA** | `lucide-react`, Web App Manifest, Service Worker (`sw.js`) | Generator ikon PNG bawaan (`192x192` & `512x512`), SPA rewrite config (`vercel.json`). |

---

## 3. Struktur Folder & Arsitektur Kode

```text
wisma-tegar/
├── server/                         # Backend REST API (Port 5000)
│   ├── config/
│   │   └── db.js                   # Koneksi PostgreSQL Pool + SSL support
│   ├── controllers/
│   │   ├── announcementController.js
│   │   ├── authController.js
│   │   ├── complaintController.js
│   │   ├── leaseController.js
│   │   ├── paymentController.js
│   │   ├── roomController.js
│   │   ├── statsController.js
│   │   └── userController.js
│   ├── middleware/
│   │   └── auth.js                 # verifyToken & verifyRole(['admin' | 'tenant'])
│   ├── routes/
│   │   ├── announcementRoutes.js
│   │   ├── authRoutes.js
│   │   ├── complaintRoutes.js
│   │   ├── leaseRoutes.js
│   │   ├── paymentRoutes.js
│   │   ├── roomRoutes.js
│   │   ├── statsRoutes.js
│   │   └── userRoutes.js
│   ├── .env
│   └── server.js
│
├── client-admin/                   # Dashboard Web Pengelola (Port 5173)
│   ├── src/
│   │   ├── api/axios.js
│   │   ├── components/ProtectedRoute.jsx
│   │   ├── context/AuthContext.jsx
│   │   ├── layouts/DashboardLayout.{jsx,css}
│   │   ├── pages/
│   │   │   ├── Announcements.{jsx,css}
│   │   │   ├── Complaints.{jsx,css}
│   │   │   ├── DashboardOverview.{jsx,css}
│   │   │   ├── Leases.{jsx,css}
│   │   │   ├── Login.{jsx,css}
│   │   │   ├── Payments.{jsx,css}
│   │   │   ├── Rooms.{jsx,css}
│   │   │   └── Tenants.{jsx,css}
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   └── vercel.json
│
└── client-tenant/                  # PWA Mobile Penghuni (Port 5174)
    ├── public/
    │   ├── manifest.json
    │   ├── pwa-192x192.png
    │   ├── pwa-512x512.png
    │   └── sw.js
    ├── src/
    │   ├── api/axios.js
    │   ├── components/ProtectedRoute.jsx
    │   ├── context/AuthContext.jsx
    │   ├── layouts/TenantLayout.{jsx,css}
    │   ├── pages/
    │   │   ├── Login.{jsx,css}
    │   │   ├── TenantAnnouncements.{jsx,css}
    │   │   ├── TenantComplaints.{jsx,css}
    │   │   ├── TenantHome.{jsx,css}
    │   │   └── TenantProfile.{jsx,css}
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── index.html
    └── vercel.json

```

---

## 4. Kode Lengkap Terbaru File-File Inti

### A. Backend: Konfigurasi Server & Database

#### `server/server.js`

```javascript
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const roomRoutes = require('./routes/roomRoutes');
const leaseRoutes = require('./routes/leaseRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const announcementRoutes = require('./routes/announcementRoutes');
const statsRoutes = require('./routes/statsRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();

const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://localhost:5174')
  .split(',')
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Diblokir oleh kebijakan CORS Wisma Tegar'));
      }
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ limit: '5mb', extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/leases', leaseRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/users', userRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server Wisma Tegar berjalan di port ${PORT}`));

```

#### `server/config/db.js`

```javascript
const { Pool } = require('pg');
require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: isProduction ? { rejectUnauthorized: false } : false,
});

module.exports = pool;

```

#### `server/controllers/statsController.js`

```javascript
const db = require('../config/db');

exports.getDashboardStats = async (req, res) => {
  try {
    const currentMonthYear = new Date().toISOString().slice(0, 7);

    const [roomsStats, pendingPayments, monthlyRevenue, pendingComplaints] = await Promise.all([
      db.query(`
        SELECT 
          COUNT(*) AS total,
          COUNT(*) FILTER (WHERE status = 'occupied') AS occupied,
          COUNT(*) FILTER (WHERE status = 'vacant') AS vacant,
          COUNT(*) FILTER (WHERE status = 'maintenance') AS maintenance
        FROM rooms
      `),
      db.query(`SELECT COUNT(*) FROM payments WHERE status = 'pending'`),
      db.query(
        `SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE status = 'approved' AND month_year = $1`,
        [currentMonthYear]
      ),
      db.query(`SELECT COUNT(*) FROM complaints WHERE status = 'pending'`)
    ]);

    res.json({
      rooms: {
        total: parseInt(roomsStats.rows[0].total),
        occupied: parseInt(roomsStats.rows[0].occupied),
        vacant: parseInt(roomsStats.rows[0].vacant),
        maintenance: parseInt(roomsStats.rows[0].maintenance)
      },
      pending_payments: parseInt(pendingPayments.rows[0].count),
      monthly_revenue: parseFloat(monthlyRevenue.rows[0].total),
      pending_complaints: parseInt(pendingComplaints.rows[0].count)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

```

#### `server/controllers/userController.js`

```javascript
const db = require('../config/db');
const bcrypt = require('bcryptjs');

exports.getTenants = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT u.id, u.name, u.phone, u.created_at,
              r.room_number AS active_room
       FROM users u
       LEFT JOIN leases l ON u.id = l.tenant_id AND l.status = 'active'
       LEFT JOIN rooms r ON l.room_id = r.id
       WHERE u.role = 'tenant'
       ORDER BY u.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createTenant = async (req, res) => {
  const { name, phone, password } = req.body;
  try {
    if (!name || !phone || !password) {
      return res.status(400).json({ message: 'Nama, nomor HP, dan kata sandi wajib diisi' });
    }

    const existing = await db.query('SELECT id FROM users WHERE phone = $1', [phone]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ message: 'Nomor HP/WhatsApp sudah terdaftar' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await db.query(
      `INSERT INTO users (name, phone, password, role)
       VALUES ($1, $2, $3, 'tenant')
       RETURNING id, name, phone, role, created_at`,
      [name, phone, hashedPassword]
    );

    res.status(201).json({
      message: 'Akun penghuni berhasil dibuat',
      tenant: newUser.rows[0],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateTenant = async (req, res) => {
  const { id } = req.params;
  const { name, phone, password } = req.body;
  try {
    const duplicate = await db.query(
      'SELECT id FROM users WHERE phone = $1 AND id != $2',
      [phone, id]
    );
    if (duplicate.rows.length > 0) {
      return res.status(400).json({ message: 'Nomor HP/WhatsApp sudah digunakan akun lain' });
    }

    let result;
    if (password && password.trim() !== '') {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      result = await db.query(
        `UPDATE users SET name = $1, phone = $2, password = $3
         WHERE id = $4 AND role = 'tenant'
         RETURNING id, name, phone`,
        [name, phone, hashedPassword, id]
      );
    } else {
      result = await db.query(
        `UPDATE users SET name = $1, phone = $2
         WHERE id = $3 AND role = 'tenant'
         RETURNING id, name, phone`,
        [name, phone, id]
      );
    }

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Akun penghuni tidak ditemukan' });
    }

    res.json({ message: 'Data penghuni berhasil diperbarui', tenant: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteTenant = async (req, res) => {
  const { id } = req.params;
  try {
    const activeLease = await db.query(
      "SELECT id FROM leases WHERE tenant_id = $1 AND status = 'active'",
      [id]
    );
    if (activeLease.rows.length > 0) {
      return res.status(400).json({
        message: 'Penghuni masih menempati kamar aktif. Lakukan Check-Out terlebih dahulu.',
      });
    }

    const deleted = await db.query(
      "DELETE FROM users WHERE id = $1 AND role = 'tenant' RETURNING id",
      [id]
    );
    if (deleted.rows.length === 0) {
      return res.status(404).json({ message: 'Akun penghuni tidak ditemukan' });
    }

    res.json({ message: 'Akun penghuni berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

```

#### `server/controllers/announcementController.js`

```javascript
const db = require('../config/db');

exports.getAllAnnouncements = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM announcements ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createAnnouncement = async (req, res) => {
  const { title, content } = req.body;
  try {
    const newAnnouncement = await db.query(
      'INSERT INTO announcements (title, content) VALUES ($1, $2) RETURNING *',
      [title, content]
    );
    res.status(201).json({
      message: 'Pengumuman berhasil dipublikasikan',
      announcement: newAnnouncement.rows[0],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteAnnouncement = async (req, res) => {
  const { id } = req.params;
  try {
    const deleted = await db.query(
      'DELETE FROM announcements WHERE id = $1 RETURNING *',
      [id]
    );
    if (deleted.rows.length === 0) {
      return res.status(404).json({ message: 'Pengumuman tidak ditemukan' });
    }
    res.json({ message: 'Pengumuman berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

```

---

### B. Frontend Admin (`client-admin`)

#### `client-admin/src/api/axios.js`

```javascript
import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;

```

#### `client-admin/src/App.jsx`

```jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

import Login from './pages/Login';
import DashboardOverview from './pages/DashboardOverview';
import Rooms from './pages/Rooms';
import Tenants from './pages/Tenants';
import Leases from './pages/Leases';
import Payments from './pages/Payments';
import Complaints from './pages/Complaints';
import Announcements from './pages/Announcements';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoute allowedRole="admin" />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<DashboardOverview />} />
              <Route path="/rooms" element={<Rooms />} />
              <Route path="/tenants" element={<Tenants />} />
              <Route path="/leases" element={<Leases />} />
              <Route path="/payments" element={<Payments />} />
              <Route path="/complaints" element={<Complaints />} />
              <Route path="/announcements" element={<Announcements />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

```

#### `client-admin/src/pages/Leases.jsx`

```jsx
import { useState, useEffect } from 'react';
import API from '../api/axios';
import { UserPlus, LogOut, X } from 'lucide-react';
import './Leases.css';

export default function Leases() {
  const [leases, setLeases] = useState([]);
  const [vacantRooms, setVacantRooms] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    tenant_id: '',
    room_id: '',
    start_date: new Date().toISOString().split('T')[0],
  });

  const fetchData = async () => {
    try {
      const [roomsRes, leasesRes, tenantsRes] = await Promise.all([
        API.get('/rooms'),
        API.get('/leases'),
        API.get('/users/tenants'),
      ]);

      const vacant = roomsRes.data.filter((r) => r.status === 'vacant');
      setVacantRooms(vacant);
      setLeases(leasesRes.data);
      setTenants(tenantsRes.data);
    } catch (err) {
      console.error('Detail error Leases:', err);
      alert(err.response?.data?.message || err.message || 'Gagal mengambil data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = () => {
    setFormData({
      tenant_id: '',
      room_id: vacantRooms[0]?.id || '',
      start_date: new Date().toISOString().split('T')[0],
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/leases', formData);
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mendaftarkan penghuni');
    }
  };

  const handleEndLease = async (leaseId, roomNumber) => {
    if (!confirm(`Proses Check-Out untuk kamar ${roomNumber}? Status kamar akan kembali Kosong.`)) return;
    try {
      await API.put(`/leases/${leaseId}/end`, {
        end_date: new Date().toISOString().split('T')[0],
      });
      fetchData();
    } catch (err) {
      alert('Gagal memproses check-out');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Penghuni & Kontrak Sewa</h1>
        <button className="btn-add" onClick={handleOpenModal} disabled={vacantRooms.length === 0}>
          <UserPlus size={18} />
          <span>Assign Penghuni Baru</span>
        </button>
      </div>

      <div className="table-card">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Penghuni</th>
                <th>No. Kamar</th>
                <th>Tgl Masuk</th>
                <th>Tgl Keluar</th>
                <th>Status</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="text-center py-6">Memuat data...</td></tr>
              ) : leases.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-6">Belum ada kontrak sewa aktif</td></tr>
              ) : (
                leases.map((lease) => (
                  <tr key={lease.id}>
                    <td className="font-semibold text-gray-900">
                      {lease.tenant_name || `Tenant ID: ${lease.tenant_id}`}
                    </td>
                    <td>Kamar {lease.room_number || lease.room_id}</td>
                    <td>{new Date(lease.start_date).toLocaleDateString('id-ID')}</td>
                    <td>{lease.end_date ? new Date(lease.end_date).toLocaleDateString('id-ID') : '-'}</td>
                    <td>
                      <span className={lease.status === 'active' ? 'badge-active' : 'badge-ended'}>
                        {lease.status === 'active' ? 'Aktif' : 'Selesai'}
                      </span>
                    </td>
                    <td className="text-right">
                      {lease.status === 'active' && (
                        <button
                          className="btn-checkout"
                          onClick={() => handleEndLease(lease.id, lease.room_number || lease.room_id)}
                        >
                          <LogOut size={14} />
                          <span>Check-Out</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="text-lg font-bold text-gray-800">Assign Penghuni ke Kamar</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Pilih Penghuni</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.tenant_id}
                    onChange={(e) => setFormData({ ...formData, tenant_id: e.target.value })}
                    required
                  >
                    <option value="">-- Pilih Penghuni --</option>
                    {tenants.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.phone})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Pilih Kamar Kosong</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.room_id}
                    onChange={(e) => setFormData({ ...formData, room_id: e.target.value })}
                    required
                  >
                    {vacantRooms.map((room) => (
                      <option key={room.id} value={room.id}>
                        Kamar {room.room_number} ({room.type} - Rp {Number(room.price).toLocaleString('id-ID')})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Tanggal Masuk</label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
                >
                  Simpan Kontrak
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

```

---

### C. Frontend PWA Penghuni (`client-tenant`)

#### `client-tenant/src/App.jsx`

```jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import TenantLayout from './layouts/TenantLayout';

import Login from './pages/Login';
import TenantHome from './pages/TenantHome';
import TenantComplaints from './pages/TenantComplaints';
import TenantAnnouncements from './pages/TenantAnnouncements';
import TenantProfile from './pages/TenantProfile';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoute allowedRole="tenant" />}>
            <Route element={<TenantLayout />}>
              <Route path="/home" element={<TenantHome />} />
              <Route path="/complaints" element={<TenantComplaints />} />
              <Route path="/announcements" element={<TenantAnnouncements />} />
              <Route path="/profile" element={<TenantProfile />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

```

#### `client-tenant/public/sw.js`

```javascript
const CACHE_NAME = 'wisma-tegar-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || event.request.url.includes('/api/')) {
    return;
  }

  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

```

---

## 5. Daftar Bug yang Sudah Diperbaiki & Catatan Teknis Terakhir

1. **Missing `src/api/axios.js` & Import Typo (`client-admin`):** File instance Axios telah dibuat di `src/api/axios.js` dan sintaksis import terpotong di `Login.jsx` sudah dibersihkan.
2. **State `tenants` Tidak Terdefinisi (`client-admin/src/pages/Leases.jsx`):** Sebelumnya menyebabkan `ReferenceError: setTenants is not defined` saat memuat halaman sewa. Sudah diperbaiki dengan deklarasi state `const [tenants, setTenants] = useState([])` dan pelaporan error mendetail di console.
3. **Sinkronisasi Endpoint Backend:** Penambahan `GET /api/leases`, `GET /api/leases/my`, `POST /api/payments`, serta CRUD penuh `GET/POST/PUT/DELETE /api/users/tenants` dan `/api/announcements` agar seluruh panggilan frontend tidak mengalami 404.
4. **Potensi Kendala Saat Uji Coba & Build (Wajib Diperhatikan):**
* **Paket `bcrypt` vs `bcryptjs`:** Pastikan nama paket yang di-import di `server/controllers/userController.js` sama dengan yang terpasang di `server/package.json` (`bcryptjs` atau `bcrypt`).
* **Case-Sensitive File Import:** Sebelum menjalankan `npm run build` untuk deployment Linux/Vercel, pastikan penulisan huruf besar/kecil di seluruh statement `import` cocok 100% dengan nama file di disk.
* **Aset Ikon PWA:** File `client-tenant/public/pwa-192x192.png` dan `pwa-512x512.png` wajib tersedia secara fisik (bisa dibuat memakai skrip Node `generate-icons.js` atau logo asli) agar instalasi PWA berjalan valid.



---

## 6. Rencana Langkah Selanjutnya (Next Steps)

1. **Eksekusi Pengisian Data Real:**
* Registrasi 1 akun `admin` awal melalui `POST /api/auth/register`.
* Input daftar kamar asli di menu **Kelola Kamar**, daftarkan akun penghuni eksisting di **Akun Penghuni**, hubungkan di **Penghuni & Sewa**, lalu terbitkan tagihan bulan berjalan di **Pembayaran**.


2. **Validasi Production Build Lokal:**
* Jalankan `npm run build && npm run preview` pada folder `client-admin` dan `client-tenant` untuk memastikan proses *bundling* bersih tanpa error.


3. **Deployment ke Cloud:**
* Deploy database PostgreSQL (Neon / Supabase / Railway) dan impor skema tabel.
* Deploy `server` ke Railway / Render dengan mengatur variabel `DATABASE_URL`, `JWT_SECRET`, `NODE_ENV=production`, dan `ALLOWED_ORIGINS`.
* Deploy `client-admin` dan `client-tenant` sebagai dua proyek terpisah di Vercel dengan mengatur `VITE_API_BASE_URL` mengarah ke URL backend publik.


4. **Pengembangan Fitur Lanjutan (Opsional / Pengembangan Skripsi):**
* Fitur rekapitulasi dan ekspor laporan keuangan bulanan (CSV/PDF) di Dashboard Admin.
* Fitur ubah kata sandi mandiri di halaman Profil PWA Penghuni.