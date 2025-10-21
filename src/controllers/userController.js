import * as UserModel from '../models/userModel.js';
import cloudinary from '../config/cloudinary.js';
import streamifier from 'streamifier';
import bcrypt from 'bcryptjs';

// List semua user (sementara untuk admin/testing)
export const listAllUsers = async (req, res) => {
  try {
    const users = await UserModel.getAllUsers();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch users', error: err.message });
  }
};

// Ambil profil user yang sedang login
export const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await UserModel.getUserById(userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch profile', error: err.message });
  }
};

// Update profil user sendiri
export const updateMe = async (req, res) => {
  try {
    const userId = req.user.id;
    const { username, email, password } = req.body;

    if (!username && !email && !password) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    let updatedUser;
    if (password) {
      // Hash password sebelum update
      const hashed = await bcrypt.hash(password, 10);
      updatedUser = await UserModel.updateUserInfo(userId, username, email, hashed);
    } else {
      updatedUser = await UserModel.updateUserInfo(userId, username, email);
    }

    res.json({ message: 'Profile updated successfully', user: updatedUser });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ message: 'Username or email already in use' });
    }
    res.status(500).json({ message: 'Failed to update profile', error: err.message });
  }
};

// Hapus akun user sendiri
export const deleteMe = async (req, res) => {
  try {
    const userId = req.user.id;

    await UserModel.deleteUserById(userId);
    res.status(200).json({ message: 'Your account has been deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete account', error: err.message });
  }
};

// Upload avatar ke Cloudinary dan simpan ke DB
export const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const userId = req.user.id;

    // Upload ke Cloudinary
    const uploadStream = () =>
      new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'avatars' },
          (err, result) => {
            if (err) reject(err);
            else resolve(result);
          }
        );
        streamifier.createReadStream(req.file.buffer).pipe(stream);
      });

    const result = await uploadStream();

    // Simpan URL avatar baru ke database
    const updatedUser = await UserModel.updateUserAvatar(userId, result.secure_url);

    res.status(200).json({
      message: 'Avatar uploaded successfully',
      url: result.secure_url,
      user: updatedUser,
    });
  } catch (err) {
    res.status(500).json({ message: 'Upload failed', error: err.message });
  }
};
