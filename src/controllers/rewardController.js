const { Op } = require('sequelize');
const { RewardItem } = require('../models');

// GET /api/rewards?search=...
const getRewards = async (req, res) => {
  try {
    const search = (req.query.search || '').trim();
    const whereClause = search
      ? { nama_reward: { [Op.iLike]: `%${search}%` } }
      : {};

    const rewards = await RewardItem.findAll({
      where: whereClause,
      order: [['id', 'ASC']],
    });

    return res.json({ success: true, data: rewards });
  } catch (err) {
    console.error('getRewards error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat katalog reward.' });
  }
};

// POST /api/rewards (Admin)
const createReward = async (req, res) => {
  try {
    const { nama_reward, poin_dibutuhkan, stok, deskripsi } = req.body;
    const poin = Number(poin_dibutuhkan);
    const stokNum = Number(stok);

    if (
      !nama_reward ||
      !nama_reward.trim() ||
      !Number.isInteger(poin) ||
      poin <= 0 ||
      !Number.isInteger(stokNum) ||
      stokNum < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Periksa kembali nama hadiah, poin_dibutuhkan (> 0), dan stok (>= 0).',
      });
    }

    const reward = await RewardItem.create({
      nama_reward: nama_reward.trim(),
      poin_dibutuhkan: poin,
      stok: stokNum,
      deskripsi: deskripsi ? deskripsi.trim() : null,
    });

    return res.status(201).json({
      success: true,
      message: 'Reward berhasil ditambahkan.',
      data: reward,
    });
  } catch (err) {
    console.error('createReward error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menambahkan reward.' });
  }
};

// PUT /api/rewards/:id (Admin)
const updateReward = async (req, res) => {
  try {
    const { id } = req.params;
    const { nama_reward, poin_dibutuhkan, stok, deskripsi } = req.body;
    const poin = Number(poin_dibutuhkan);
    const stokNum = Number(stok);

    if (
      !nama_reward ||
      !nama_reward.trim() ||
      !Number.isInteger(poin) ||
      poin <= 0 ||
      !Number.isInteger(stokNum) ||
      stokNum < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Periksa kembali nama hadiah, poin_dibutuhkan (> 0), dan stok (>= 0).',
      });
    }

    const reward = await RewardItem.findByPk(id);
    if (!reward) {
      return res.status(404).json({ success: false, message: 'Reward tidak ditemukan.' });
    }

    await reward.update({
      nama_reward: nama_reward.trim(),
      poin_dibutuhkan: poin,
      stok: stokNum,
      deskripsi: deskripsi ? deskripsi.trim() : null,
    });

    return res.json({
      success: true,
      message: 'Reward berhasil diperbarui.',
      data: reward,
    });
  } catch (err) {
    console.error('updateReward error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui reward.' });
  }
};

// DELETE /api/rewards/:id (Admin)
const deleteReward = async (req, res) => {
  try {
    const { id } = req.params;
    const reward = await RewardItem.findByPk(id);
    if (!reward) {
      return res.status(404).json({ success: false, message: 'Reward tidak ditemukan.' });
    }

    await reward.destroy();
    return res.json({ success: true, message: 'Reward berhasil dihapus.' });
  } catch (err) {
    if (err.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({
        success: false,
        message: 'Reward tidak dapat dihapus karena masih dipakai pada riwayat penukaran.',
      });
    }
    console.error('deleteReward error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menghapus reward.' });
  }
};

module.exports = { getRewards, createReward, updateReward, deleteReward };