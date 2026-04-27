import jwt from 'jsonwebtoken';
import pool from '../config/database.js';

// Verifica se o token JWT é válido
export const authenticate = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ success: false, message: 'Token de acesso necessário.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const [rows] = await pool.query(
      'SELECT id, name, email, role, is_active, course, study_area FROM users WHERE id = ?',
      [decoded.id]
    );

    if (!rows.length || !rows[0].is_active) {
      return res.status(401).json({ success: false, message: 'Utilizador não encontrado ou inativo.' });
    }

    req.user = rows[0];
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expirado.', code: 'TOKEN_EXPIRED' });
    }
    return res.status(403).json({ success: false, message: 'Token inválido.' });
  }
};

// Verifica se o utilizador tem o role necessário
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Não autenticado.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Acesso negado. Necessário role: ${roles.join(' ou ')}.`,
      });
    }
    next();
  };
};
