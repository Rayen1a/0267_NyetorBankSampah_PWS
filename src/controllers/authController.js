const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const generateTokens = (user) => {
  const payload = { id: user.id, email: user.email, role: user.role };
  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES || '1d',
  });
  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES || '30d',
  });
  return { accessToken, refreshToken };
};

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { nama, blok_rumah, email, password, telegram_chat_id } = req.body;

    if (!nama || nama.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Nama lengkap wajib diisi (minimal 3 karakter).',
      });
    }
    if (!blok_rumah || blok_rumah.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Alamat blok rumah wajib diisi.',
      });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Format email tidak valid.',
      });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Kata sandi minimal harus terdiri dari 6 karakter.',
      });
    }
    const chatIdRegex = /^-?\d+$/;
    if (!telegram_chat_id || !chatIdRegex.test(String(telegram_chat_id).trim())) {
      return res.status(400).json({
        success: false,
        message: 'Telegram Chat ID wajib diisi dengan angka yang valid.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Email sudah terdaftar. Silakan gunakan email lain.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      nama: nama.trim(),
      blok_rumah: blok_rumah.trim(),
      email: normalizedEmail,
      password_hash: passwordHash,
      role: 'nasabah',
      telegram_chat_id: String(telegram_chat_id).trim(),
      total_poin: 0,
      total_berat_kg: 0.0,
    });

    return res.status(201).json({
      success: true,
      message: 'Pendaftaran berhasil. Silakan login.',
      data: {
        id: newUser.id,
        nama: newUser.nama,
        blok_rumah: newUser.blok_rumah,
        email: newUser.email,
        role: newUser.role,
        telegram_chat_id: newUser.telegram_chat_id,
        total_poin: newUser.total_poin,
        total_berat_kg: parseFloat(newUser.total_berat_kg),
        created_at: newUser.created_at,
      },
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server saat registrasi.',
    });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan kata sandi tidak boleh kosong.',
      });
    }

    const user = await User.findOne({ where: { email: email.toLowerCase().trim() } });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email atau kata sandi salah.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Email atau kata sandi salah.',
      });
    }

    const { accessToken, refreshToken } = generateTokens(user);

    return res.status(200).json({
      success: true,
      message: 'Login berhasil.',
      token: accessToken, // tetap dipertahankan untuk kompatibilitas PAM
      refreshToken,
      user: {
        id: user.id,
        nama: user.nama,
        blok_rumah: user.blok_rumah,
        email: user.email,
        role: user.role,
        telegram_chat_id: user.telegram_chat_id,
        total_poin: user.total_poin,
        total_berat_kg: parseFloat(user.total_berat_kg),
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server saat login.',
    });
  }
};

// POST /api/auth/refresh
const refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token wajib dikirim.',
      });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findByPk(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Pengguna tidak ditemukan.',
      });
    }

    const tokens = generateTokens(user);
    return res.status(200).json({
      success: true,
      message: 'Token berhasil diperbarui.',
      token: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Refresh token tidak valid atau sudah kedaluwarsa.',
    });
  }
};

// GET /api/auth/profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: [
        'id',
        'nama',
        'blok_rumah',
        'email',
        'role',
        'telegram_chat_id',
        'total_poin',
        'total_berat_kg',
        'created_at',
      ],
    });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Pengguna tidak ditemukan.',
      });
    }
    return res.status(200).json({
      success: true,
      data: {
        ...user.toJSON(),
        total_berat_kg: parseFloat(user.total_berat_kg),
      },
    });
  } catch (err) {
    console.error('Profile error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat profil pengguna.',
    });
  }
};

// PUT /api/auth/profile
const updateProfile = async (req, res) => {
  try {
    const { nama, blok_rumah, telegram_chat_id } = req.body;

    if (!nama || nama.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Nama lengkap wajib diisi (minimal 3 karakter).',
      });
    }
    if (!blok_rumah || blok_rumah.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Alamat blok rumah wajib diisi.',
      });
    }
    const chatIdRegex = /^-?\d+$/;
    if (!telegram_chat_id || !chatIdRegex.test(String(telegram_chat_id).trim())) {
      return res.status(400).json({
        success: false,
        message: 'Telegram Chat ID wajib diisi dengan angka yang valid.',
      });
    }

    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Pengguna tidak ditemukan.',
      });
    }

    await user.update({
      nama: nama.trim(),
      blok_rumah: blok_rumah.trim(),
      telegram_chat_id: String(telegram_chat_id).trim(),
    });

    return res.status(200).json({
      success: true,
      message: 'Profil berhasil diperbarui.',
      data: {
        id: user.id,
        nama: user.nama,
        blok_rumah: user.blok_rumah,
        email: user.email,
        role: user.role,
        telegram_chat_id: user.telegram_chat_id,
        total_poin: user.total_poin,
        total_berat_kg: parseFloat(user.total_berat_kg),
        created_at: user.created_at,
      },
    });
  } catch (err) {
    console.error('Update profile error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui profil pengguna.',
    });
  }
};

module.exports = { register, login, refresh, getProfile, updateProfile };