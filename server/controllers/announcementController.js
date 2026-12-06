const db = require('../config/db');

// Admin & Tenant: Ambil semua pengumuman terbaru
exports.getAllAnnouncements = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM announcements ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Admin: Buat pengumuman baru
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

// Admin: Hapus pengumuman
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