const db = require('../config/db');

// Tenant: Lihat daftar tagihan milik sendiri
exports.getTenantPayments = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT p.*, r.room_number FROM payments p
       JOIN leases l ON p.lease_id = l.id
       JOIN rooms r ON l.room_id = r.id
       WHERE l.tenant_id = $1 ORDER BY p.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Tenant: Unggah/Kirim Bukti Bayar
exports.uploadProof = async (req, res) => {
  const { payment_id, proof_url } = req.body;
  try {
    const updated = await db.query(
      `UPDATE payments SET proof_url = $1, status = 'pending', paid_at = NOW() 
       WHERE id = $2 RETURNING *`,
      [proof_url, payment_id]
    );
    res.json({ message: 'Bukti pembayaran berhasil diunggah', payment: updated.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Admin: Lihat semua tagihan & status
exports.getAllPayments = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT p.*, u.name AS tenant_name, r.room_number FROM payments p
       JOIN leases l ON p.lease_id = l.id
       JOIN users u ON l.tenant_id = u.id
       JOIN rooms r ON l.room_id = r.id
       ORDER BY p.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Admin: Setujui / Tolak Pembayaran
exports.verifyPayment = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // 'approved' atau 'rejected'
  try {
    const updated = await db.query(
      'UPDATE payments SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
    res.json({ message: `Status pembayaran diperbarui ke ${status}`, payment: updated.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createPayment = async (req, res) => {
  const { lease_id, month_year, amount } = req.body;
  try {
    const newPayment = await db.query(
      `INSERT INTO payments (lease_id, month_year, amount, status) 
       VALUES ($1, $2, $3, 'pending') RETURNING *`,
      [lease_id, month_year, amount]
    );
    res.status(201).json({ message: 'Tagihan berhasil dibuat', payment: newPayment.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};