const db = require('../config/db');
const bcrypt = require('bcryptjs'); // sesuaikan ke 'bcrypt' jika di authController memakai paket bcrypt

// Ambil semua akun penghuni beserta info kamar aktif (jika ada)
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

// Tambah akun penghuni baru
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

// Edit data penghuni & reset password (opsional)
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

// Hapus akun penghuni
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