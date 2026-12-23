const { Op } = require('sequelize');
const { User } = require('../models');

// GET /api/users?search=...&role=... (Admin)
const getUsers = async (req, res) => {
  try {
    const search = (req.query.search || '').trim();
    const roleFilter = (req.query.role || '').trim();

    const whereClause = {};
    if (roleFilter) whereClause.role = roleFilter;
    if (search) {
      whereClause[Op.or] = [
        { nama: { [Op.iLike]: `%${search}%` } },
        { blok_rumah: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const users = await User.findAll({
      where: whereClause,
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
      order: [['id', 'ASC']],
    });

    const data = users.map((u) => ({
      ...u.toJSON(),
      total_berat_kg: parseFloat(u.total_berat_kg),
    }));

    return res.json({ success: true, data });
  } catch (err) {
    console.error('getUsers error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat data pengguna.' });
  }
};

// GET /api/users/:id (Admin atau pemilik akun)
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    if (req.user.role !== 'admin' && req.user.id !== Number(id)) {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki akses untuk melihat data pengguna ini.',
      });
    }

    const user = await User.findByPk(id, {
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
      return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });
    }

    return res.json({
      success: true,
      data: {
        ...user.toJSON(),
        total_berat_kg: parseFloat(user.total_berat_kg),
      },
    });
  } catch (err) {
    console.error('getUserById error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat detail pengguna.' });
  }
};

// PUT /api/users/:id (Admin atau pemilik akun)
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (req.user.role !== 'admin' && req.user.id !== Number(id)) {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki akses untuk mengubah data pengguna ini.',
      });
    }

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });
    }

    const { nama, blok_rumah, telegram_chat_id } = req.body;
    if (nama !== undefined && nama.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Nama lengkap minimal 3 karakter.',
      });
    }
    if (telegram_chat_id !== undefined && !/^-?\d+$/.test(String(telegram_chat_id).trim())) {
      return res.status(400).json({
        success: false,
        message: 'Telegram Chat ID harus berupa angka yang valid.',
      });
    }

    await user.update({
      nama: nama !== undefined ? nama.trim() : user.nama,
      blok_rumah: blok_rumah !== undefined ? blok_rumah.trim() : user.blok_rumah,
      telegram_chat_id:
        telegram_chat_id !== undefined ? String(telegram_chat_id).trim() : user.telegram_chat_id,
    });

    return res.json({
      success: true,
      message: 'Profil pengguna berhasil diperbarui.',
      data: {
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
    console.error('updateUser error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui data pengguna.' });
  }
};

// DELETE /api/users/:id (Admin)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (req.user.id === Number(id)) {
      return res.status(400).json({
        success: false,
        message: 'Admin tidak dapat menghapus akun sendiri.',
      });
    }

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });
    }

    await user.destroy();
    return res.json({ success: true, message: 'Pengguna berhasil dihapus.' });
  } catch (err) {
    if (err.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({
        success: false,
        message: 'Pengguna tidak dapat dihapus karena masih memiliki riwayat transaksi.',
      });
    }
    console.error('deleteUser error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menghapus pengguna.' });
  }
};

module.exports = { getUsers, getUserById, updateUser, deleteUser };