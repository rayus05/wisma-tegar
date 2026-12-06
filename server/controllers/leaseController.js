const db = require('../config/db');

exports.createLease = async (req, res) => {
  const { tenant_id, room_id, start_date } = req.body;
  try {
    await db.query('BEGIN');
    
    // 1. Buat data kontrak sewa
    const lease = await db.query(
      'INSERT INTO leases (tenant_id, room_id, start_date) VALUES ($1, $2, $3) RETURNING *',
      [tenant_id, room_id, start_date]
    );

    // 2. Ubah status kamar jadi occupied
    await db.query('UPDATE rooms SET status = $1 WHERE id = $2', ['occupied', room_id]);

    await db.query('COMMIT');
    res.status(201).json({ message: 'Penghuni berhasil di-assign ke kamar', lease: lease.rows[0] });
  } catch (err) {
    await db.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  }
};

exports.endLease = async (req, res) => {
  const { id } = req.params; // lease_id
  const { end_date } = req.body;
  try {
    await db.query('BEGIN');

    const lease = await db.query(
      'UPDATE leases SET end_date = $1, status = $2 WHERE id = $3 RETURNING *',
      [end_date || new Date(), 'ended', id]
    );

    if (lease.rows.length === 0) {
      await db.query('ROLLBACK');
      return res.status(404).json({ message: 'Kontrak tidak ditemukan' });
    }

    // Ubah status kamar kembali vacant
    await db.query('UPDATE rooms SET status = $1 WHERE id = $2', ['vacant', lease.rows[0].room_id]);

    await db.query('COMMIT');
    res.json({ message: 'Proses check-out berhasil', lease: lease.rows[0] });
  } catch (err) {
    await db.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  }
};

exports.getAllLeases = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT l.*, u.name AS tenant_name, u.phone AS tenant_phone, r.room_number, r.type AS room_type 
       FROM leases l
       JOIN users u ON l.tenant_id = u.id
       JOIN rooms r ON l.room_id = r.id
       ORDER BY l.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMyLease = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT l.*, r.room_number, r.type AS room_type, r.price 
       FROM leases l
       JOIN rooms r ON l.room_id = r.id
       WHERE l.tenant_id = $1 AND l.status = 'active'
       ORDER BY l.created_at DESC LIMIT 1`,
      [req.user.id]
    );
    res.json(result.rows[0] || null);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};