const db = require('../config/db');

exports.getAllRooms = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM rooms ORDER BY room_number ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createRoom = async (req, res) => {
  const { room_number, type, price } = req.body;
  try {
    const newRoom = await db.query(
      'INSERT INTO rooms (room_number, type, price) VALUES ($1, $2, $3) RETURNING *',
      [room_number, type, price]
    );
    res.status(201).json({ message: 'Kamar berhasil ditambahkan', room: newRoom.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateRoom = async (req, res) => {
  const { id } = req.params;
  const { room_number, type, price, status } = req.body;
  try {
    const updated = await db.query(
      'UPDATE rooms SET room_number = $1, type = $2, price = $3, status = $4 WHERE id = $5 RETURNING *',
      [room_number, type, price, status, id]
    );
    if (updated.rows.length === 0) return res.status(404).json({ message: 'Kamar tidak ditemukan' });
    res.json({ message: 'Kamar berhasil diperbarui', room: updated.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteRoom = async (req, res) => {
  const { id } = req.params;
  try {
    const deleted = await db.query('DELETE FROM rooms WHERE id = $1 RETURNING *', [id]);
    if (deleted.rows.length === 0) return res.status(404).json({ message: 'Kamar tidak ditemukan' });
    res.json({ message: 'Kamar berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};