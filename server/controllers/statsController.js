const db = require('../config/db');

exports.getDashboardStats = async (req, res) => {
  try {
    const currentMonthYear = new Date().toISOString().slice(0, 7); // Format: YYYY-MM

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