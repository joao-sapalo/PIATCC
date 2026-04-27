import bcrypt from 'bcryptjs';
import pool from '../config/database.js';

// GET /api/users  (admin only)
export const getAllUsers = async (req, res) => {
  const { page = 1, limit = 10, search = '' } = req.query;
  const offset = (page - 1) * limit;

  try {
    const searchParam = `%${search}%`;
    const [users] = await pool.query(
      `SELECT id, name, email, role, is_active, created_at, last_login
       FROM users
       WHERE name LIKE ? OR email LIKE ?
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [searchParam, searchParam, Number(limit), Number(offset)]
    );

    const [[{ total }]] = await pool.query(
      'SELECT COUNT(*) as total FROM users WHERE name LIKE ? OR email LIKE ?',
      [searchParam, searchParam]
    );

    res.json({
      success: true,
      data: users,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Erro em getAllUsers:', error);
    res.status(500).json({ success: false, message: 'Erro ao buscar utilizadores.' });
  }
};

// GET /api/users/:id
export const getUserById = async (req, res) => {
  const { id } = req.params;

  // Utilizador só pode ver o seu próprio perfil, admin pode ver todos
  if (req.user.role !== 'admin' && req.user.id !== Number(id)) {
    return res.status(403).json({ success: false, message: 'Acesso negado.' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, is_active, created_at, last_login FROM users WHERE id = ?',
      [id]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Utilizador não encontrado.' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao buscar utilizador.' });
  }
};

// PUT /api/users/:id
export const updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, email, password, role } = req.body;

  if (req.user.role !== 'admin' && req.user.id !== Number(id)) {
    return res.status(403).json({ success: false, message: 'Acesso negado.' });
  }

  // Apenas admin pode mudar roles
  if (role && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Não pode alterar o role.' });
  }

  try {
    const fields = [];
    const values = [];

    if (name) { fields.push('name = ?'); values.push(name); }
    if (email) { fields.push('email = ?'); values.push(email); }
    if (password) {
      const hashed = await bcrypt.hash(password, 12);
      fields.push('password = ?');
      values.push(hashed);
    }
    if (role) { fields.push('role = ?'); values.push(role); }

    if (!fields.length) {
      return res.status(400).json({ success: false, message: 'Nenhum campo para atualizar.' });
    }

    values.push(id);
    await pool.query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);

    res.json({ success: true, message: 'Utilizador atualizado com sucesso.' });
  } catch (error) {
    console.error('Erro em updateUser:', error);
    res.status(500).json({ success: false, message: 'Erro ao atualizar utilizador.' });
  }
};

// DELETE /api/users/:id (admin only)
export const deleteUser = async (req, res) => {
  const { id } = req.params;

  if (req.user.id === Number(id)) {
    return res.status(400).json({ success: false, message: 'Não pode apagar a sua própria conta.' });
  }

  try {
    await pool.query('UPDATE users SET is_active = 0 WHERE id = ?', [id]);
    res.json({ success: true, message: 'Utilizador desativado com sucesso.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao apagar utilizador.' });
  }
};
