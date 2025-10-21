import pool from '../config/db.js';
import bcrypt from 'bcryptjs';

export const createUser = async (username, email, password) => {
  const hashed = await bcrypt.hash(password, 10);
  const q = `
    INSERT INTO users (username, email, password)
    VALUES ($1, $2, $3)
    RETURNING id, username, email, role, avatar_url, updated_at;
  `;
  const { rows } = await pool.query(q, [username, email, hashed]);
  return rows[0];
};

export const getUserByEmail = async (email) => {
  const { rows } = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
  return rows[0];
};

export const getUserById = async (id) => {
  const { rows } = await pool.query(
    'SELECT id, username, email, role, avatar_url, updated_at FROM users WHERE id=$1',
    [id]
  );
  return rows[0];
};

export const getAllUsers = async () => {
  const { rows } = await pool.query(
    'SELECT id, username, email, role, avatar_url, updated_at FROM users ORDER BY id ASC'
  );
  return rows;
};

export const updateUserInfo = async (id, username, email) => {
  const q = `
    UPDATE users
    SET username=$1, email=$2
    WHERE id=$3
    RETURNING id, username, email, role, avatar_url, updated_at;
  `;
  const { rows } = await pool.query(q, [username, email, id]);
  return rows[0];
};

export const updateUserAvatar = async (id, avatarUrl) => {
  const q = `
    UPDATE users
    SET avatar_url=$1
    WHERE id=$2
    RETURNING id, username, email, role, avatar_url, updated_at;
  `;
  const { rows } = await pool.query(q, [avatarUrl, id]);
  return rows[0];
};

export const deleteUserById = async (id) => {
  await pool.query('DELETE FROM users WHERE id=$1', [id]);
  return true;
};