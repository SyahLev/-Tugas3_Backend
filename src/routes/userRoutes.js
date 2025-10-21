import express from 'express';
import upload from '../middleware/upload.js';
import { verifyToken } from '../middleware/auth.js';
import {
  listAllUsers,
  getProfile,
  updateMe,
  deleteMe,
  uploadAvatar
} from '../controllers/userController.js';

const router = express.Router();

// List semua user (disarankan hanya untuk admin)
router.get('/', verifyToken, listAllUsers);

// Ambil profil user yang sedang login
router.get('/me', verifyToken, getProfile);

// Update profil user sendiri
router.put('/me', verifyToken, updateMe);

// Hapus akun sendiri
router.delete('/me', verifyToken, deleteMe);

// Upload avatar (gunakan key: file di form-data)
router.post('/avatar', verifyToken, upload.single('file'), uploadAvatar);

export default router;