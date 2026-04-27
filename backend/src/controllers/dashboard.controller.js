import pool from '../config/database.js';

// GET /api/dashboard/stats
export const getStats = async (req, res) => {
  try {
    const [[{ totalUsers }]] = await pool.query('SELECT COUNT(*) as totalUsers FROM users WHERE is_active = 1');
    const [[{ newUsersThisMonth }]] = await pool.query(
      'SELECT COUNT(*) as newUsersThisMonth FROM users WHERE MONTH(created_at) = MONTH(NOW()) AND YEAR(created_at) = YEAR(NOW())'
    );
    const [[{ adminCount }]] = await pool.query("SELECT COUNT(*) as adminCount FROM users WHERE role = 'admin'");

    res.json({
      success: true,
      data: {
        totalUsers,
        newUsersThisMonth,
        adminCount,
        regularUsers: totalUsers - adminCount,
      },
    });
  } catch (error) {
    console.error('Erro em getStats:', error);
    res.status(500).json({ success: false, message: 'Erro ao buscar estatísticas.' });
  }
};

// GET /api/dashboard/recent-activity
export const getRecentActivity = async (req, res) => {
  try {
    const [recentUsers] = await pool.query(
      `SELECT id, name, email, role, created_at
       FROM users
       ORDER BY created_at DESC
       LIMIT 10`
    );

    const [recentLogins] = await pool.query(
      `SELECT id, name, email, last_login
       FROM users
       WHERE last_login IS NOT NULL
       ORDER BY last_login DESC
       LIMIT 10`
    );

    res.json({
      success: true,
      data: { recentUsers, recentLogins },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao buscar atividade recente.' });
  }
};

// GET /api/dashboard/users-chart
export const getUsersChart = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT 
         DATE_FORMAT(created_at, '%Y-%m') as month,
         COUNT(*) as count
       FROM users
       WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
       GROUP BY month
       ORDER BY month ASC`
    );

    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao buscar dados do gráfico.' });
  }
};
