const db = require('../config/db');

// Tenant: Buat Tiket Aduan Baru
exports.createComplaint = async (req, res) => {
  const { room_id, title, description, image_url } = req.body;
  try {
    const newComplaint = await db.query(
      `INSERT INTO complaints (tenant_id, room_id, title, description, image_url)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.user.id, room_id, title, description, image_url]
    );
    res.status(201).json({ message: 'Aduan berhasil dikirim', complaint: newComplaint.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Tenant: Lihat Aduan Sendiri
exports.getTenantComplaints = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM complaints WHERE tenant_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Admin: Lihat Seluruh Tiket Aduan
exports.getAllComplaints = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT c.*, u.name AS tenant_name, r.room_number FROM complaints c
       JOIN users u ON c.tenant_id = u.id
       JOIN rooms r ON c.room_id = r.id
       ORDER BY c.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Admin: Update Status Aduan (in_progress / solved)
exports.updateStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // 'in_progress' atau 'solved'
  try {
    const updated = await db.query(
      `UPDATE complaints SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [status, id]
    );
    res.json({ message: 'Status aduan berhasil diperbarui', complaint: updated.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};