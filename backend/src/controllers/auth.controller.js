import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import pool from '../config/database.js';

const generateTokens = (userId) => {
  const accessToken = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
  });

  const refreshToken = jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  });

  return { accessToken, refreshToken };
};

// POST /api/auth/register
export const register = async (req, res) => {
  const { name, email, password, institution, course, studyArea } = req.body;

  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) {
      return res.status(409).json({ success: false, message: 'Email já registado.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, role, course, study_area) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, hashedPassword, 'user', course || null, studyArea || null]
    );

    const { accessToken, refreshToken } = generateTokens(result.insertId);

    // Guardar refresh token
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await pool.query(
      'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, ?)',
      [result.insertId, refreshToken, expiresAt]
    );

    res.status(201).json({
      success: true,
      message: 'Conta criada com sucesso!',
      data: {
        user: { id: result.insertId, name, email, role: 'user', course, studyArea },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    console.error('Erro no register:', error);
    res.status(500).json({ success: false, message: 'Erro interno do servidor.' });
  }
};

// POST /api/auth/login
export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];

    if (!user || !user.is_active) {
      return res.status(401).json({ success: false, message: 'Credenciais inválidas.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Credenciais inválidas.' });
    }

    const { accessToken, refreshToken } = generateTokens(user.id);

    // Guardar refresh token
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await pool.query(
      'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, ?)',
      [user.id, refreshToken, expiresAt]
    );

    // Atualizar last_login
    await pool.query('UPDATE users SET last_login = NOW() WHERE id = ?', [user.id]);

    res.json({
      success: true,
      message: 'Login efetuado com sucesso!',
      data: {
        user: { id: user.id, name: user.name, email: user.email, role: user.role, course: user.course, studyArea: user.study_area },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ success: false, message: 'Erro interno do servidor.' });
  }
};

// POST /api/auth/refresh
export const refreshToken = async (req, res) => {
  const { refreshToken: token } = req.body;

  if (!token) {
    return res.status(401).json({ success: false, message: 'Refresh token necessário.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);

    const [rows] = await pool.query(
      'SELECT * FROM refresh_tokens WHERE token = ? AND user_id = ? AND expires_at > NOW() AND revoked = 0',
      [token, decoded.id]
    );

    if (!rows.length) {
      return res.status(403).json({ success: false, message: 'Refresh token inválido ou expirado.' });
    }

    // Revogar o token antigo (rotação de tokens)
    await pool.query('UPDATE refresh_tokens SET revoked = 1 WHERE token = ?', [token]);

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(decoded.id);

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await pool.query(
      'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, ?)',
      [decoded.id, newRefreshToken, expiresAt]
    );

    res.json({
      success: true,
      data: { accessToken, refreshToken: newRefreshToken },
    });
  } catch (error) {
    res.status(403).json({ success: false, message: 'Refresh token inválido.' });
  }
};

// POST /api/auth/logout
export const logout = async (req, res) => {
  const { refreshToken: token } = req.body;

  try {
    if (token) {
      await pool.query('UPDATE refresh_tokens SET revoked = 1 WHERE token = ?', [token]);
    }
    res.json({ success: true, message: 'Logout efetuado com sucesso.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao efetuar logout.' });
  }
};

// GET /api/auth/me
export const getMe = async (req, res) => {
  res.json({ success: true, data: req.user });
};
