import pool from '../config/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

// REGISTER 
export const register = async (req, res) => {
  try {
    console.log('Register body:', req.body);

    const { username, email, password } = req.body;

    // Validasi input sederhana
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Semua field wajib diisi!' });
    }

    // Cek apakah email sudah terdaftar
    const existing = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ message: 'Email sudah digunakan' });
    }

    // Hash password sebelum disimpan
    const hashed = await bcrypt.hash(password, 10);

    // Simpan user ke database
    const query = `
      INSERT INTO users (username, email, password)
      VALUES ($1, $2, $3)
      RETURNING id, username, email
    `;
    const { rows } = await pool.query(query, [username, email, hashed]);

    console.log('User baru terdaftar:', rows[0]);

    res.status(201).json({
      message: 'Registrasi berhasil',
      user: rows[0]
    });

  } catch (err) {
    console.error('❌ ERROR REGISTER:', err.message);
    res.status(500).json({
      message: 'Terjadi kesalahan saat register',
      error: err.message
    });
  }
};

// LOGIN
export const login = async (req, res) => {
  try {
    console.log('Login body:', req.body);

    const { email, password } = req.body;

    // Validasi input
    if (!email || !password) {
      return res.status(400).json({ message: 'Email dan password wajib diisi!' });
    }

    // Cari user berdasarkan email
    const query = 'SELECT * FROM users WHERE email = $1';
    const { rows } = await pool.query(query, [email]);

    console.log('Hasil pencarian user:', rows);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'User tidak ditemukan' });
    }

    const user = rows[0];
    console.log('Password dari DB:', user.password);

    // Bandingkan password input dengan hash di database
    const isValid = await bcrypt.compare(password, user.password);
    console.log('Hasil compare bcrypt:', isValid);

    if (!isValid) {
      return res.status(401).json({ message: 'Password salah' });
    }

    // Pastikan JWT_SECRET terbaca
    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET tidak ditemukan di .env');
      return res.status(500).json({ message: 'Server error: JWT secret tidak ditemukan' });
    }

    // Buat token JWT
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '2h' }
    );

    console.log('Token berhasil dibuat');

    res.status(200).json({
      message: 'Login berhasil',
      token
    });

  } catch (err) {
    console.error('ERROR LOGIN:', err.message);
    res.status(500).json({
      message: 'Login gagal',
      error: err.message
    });
  }
};
