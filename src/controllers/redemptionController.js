const { Op } = require('sequelize');
const { sequelize, RewardRedemption, User, RewardItem } = require('../models');
const { sendTelegramMessage } = require('../services/telegramService');

// POST /api/redemptions (Nasabah)
const createRedemption = async (req, res) => {
  try {
    const rewardId = Number(req.body.reward_item_id);
    if (!Number.isInteger(rewardId) || rewardId <= 0) {
      return res.status(400).json({ success: false, message: 'Item reward wajib dipilih.' });
    }

    const [user, item] = await Promise.all([
      User.findByPk(req.user.id, { attributes: ['id', 'total_poin'] }),
      RewardItem.findByPk(rewardId),
    ]);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item reward tidak ditemukan.' });
    }
    if (item.stok <= 0) {
      return res.status(400).json({ success: false, message: 'Stok hadiah sedang habis.' });
    }
    if (user.total_poin < item.poin_dibutuhkan) {
      return res.status(400).json({ success: false, message: 'Saldo poin Anda tidak mencukupi.' });
    }

    const redemption = await RewardRedemption.create({
      user_id: req.user.id,
      reward_item_id: item.id,
      poin_ditukar: item.poin_dibutuhkan,
      status: 'Menunggu',
    });

    return res.status(201).json({
      success: true,
      message: 'Pengajuan penukaran reward berhasil dikirim.',
      data: redemption,
    });
  } catch (err) {
    console.error('createRedemption error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengajukan penukaran reward.',
    });
  }
};

// GET /api/redemptions?status=...&search=... (Admin: semua; Nasabah: milik sendiri)
const getRedemptions = async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const statusFilter = (req.query.status || '').trim();
    const search = (req.query.search || '').trim();

    const whereClause = {};
    if (!isAdmin) whereClause.user_id = req.user.id;
    if (statusFilter) whereClause.status = statusFilter;

    if (search) {
      whereClause[Op.or] = [
        { '$user.nama$': { [Op.iLike]: `%${search}%` } },
        { '$reward_item.nama_reward$': { [Op.iLike]: `%${search}%` } },
      ];
    }

    const redemptions = await RewardRedemption.findAll({
      where: whereClause,
      include: [
        { model: User, as: 'user', attributes: ['id', 'nama', 'blok_rumah', 'telegram_chat_id'] },
        { model: RewardItem, as: 'reward_item', attributes: ['id', 'nama_reward', 'stok'] },
      ],
      order: [['created_at', 'DESC']],
    });

    const data = redemptions.map((red) => {
      const json = red.toJSON();
      return {
        ...json,
        nama_nasabah: json.user ? json.user.nama : null,
        blok_rumah: json.user ? json.user.blok_rumah : null,
        telegram_chat_id: json.user ? json.user.telegram_chat_id : null,
        nama_reward: json.reward_item ? json.reward_item.nama_reward : null,
        stok: json.reward_item ? json.reward_item.stok : null,
      };
    });

    return res.json({ success: true, data });
  } catch (err) {
    console.error('getRedemptions error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat riwayat penukaran.',
    });
  }
};

// PATCH /api/redemptions/:id/cancel (Nasabah)
const cancelRedemption = async (req, res) => {
  try {
    const { id } = req.params;
    const redemption = await RewardRedemption.findOne({
      where: { id, user_id: req.user.id, status: 'Menunggu' },
    });

    if (!redemption) {
      return res.status(400).json({
        success: false,
        message: 'Pengajuan penukaran tidak ditemukan atau tidak dapat dibatalkan.',
      });
    }

    await redemption.update({ status: 'Dibatalkan' });
    return res.json({
      success: true,
      message: 'Pengajuan penukaran dibatalkan.',
      data: redemption,
    });
  } catch (err) {
    console.error('cancelRedemption error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal membatalkan penukaran.',
    });
  }
};

// PATCH /api/redemptions/:id/approve (Admin — atomik + Telegram)
const approveRedemption = async (req, res) => {
  const { id } = req.params;
  const t = await sequelize.transaction();

  try {
    const redemption = await RewardRedemption.findByPk(id, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!redemption) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Data penukaran tidak ditemukan.' });
    }
    if (redemption.status !== 'Menunggu') {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: `Penukaran sudah berstatus '${redemption.status}'.`,
      });
    }

    const user = await User.findByPk(redemption.user_id, { transaction: t, lock: t.LOCK.UPDATE });
    const item = await RewardItem.findByPk(redemption.reward_item_id, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (user.total_poin < redemption.poin_ditukar) {
      await t.rollback();
      return res.status(400).json({ success: false, message: 'Saldo poin nasabah tidak mencukupi.' });
    }
    if (item.stok <= 0) {
      await t.rollback();
      return res.status(400).json({ success: false, message: 'Stok hadiah habis.' });
    }

    await user.update({ total_poin: user.total_poin - redemption.poin_ditukar }, { transaction: t });
    await item.update({ stok: item.stok - 1 }, { transaction: t });
    await redemption.update({ status: 'Sudah menukarkan poin' }, { transaction: t });

    await t.commit();

    const pesan = `Pengajuan Reward nyetorbanksampah Karang Taruna Perumahan Mutiara Jaya Regency untuk item ${item.nama_reward} sebesar ${redemption.poin_ditukar} poin telah DISETUJUI. Silakan ambil hadiah di Pos Karang Taruna.`;
    const telegramResult = await sendTelegramMessage(user.telegram_chat_id, pesan);

    return res.json({
      success: true,
      message: 'Penukaran reward disetujui.',
      data: redemption,
      telegram: telegramResult,
    });
  } catch (err) {
    await t.rollback();
    console.error('approveRedemption error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal menyetujui penukaran reward.',
    });
  }
};

// PATCH /api/redemptions/:id/reject (Admin + alasan + Telegram)
const rejectRedemption = async (req, res) => {
  try {
    const { id } = req.params;
    const { alasan_penolakan } = req.body;

    if (!alasan_penolakan || alasan_penolakan.trim().length < 5) {
      return res.status(400).json({
        success: false,
        message: 'Alasan penolakan wajib diisi (minimal 5 karakter).',
      });
    }

    const redemption = await RewardRedemption.findOne({
      where: { id, status: 'Menunggu' },
      include: [
        { model: User, as: 'user', attributes: ['telegram_chat_id'] },
        { model: RewardItem, as: 'reward_item', attributes: ['nama_reward'] },
      ],
    });

    if (!redemption) {
      return res.status(400).json({
        success: false,
        message: 'Data penukaran tidak ditemukan atau sudah diproses.',
      });
    }

    await redemption.update({
      status: 'Ditolak',
      alasan_penolakan: alasan_penolakan.trim(),
    });

    const pesan = `Pengajuan Reward nyetorbanksampah Karang Taruna Perumahan Mutiara Jaya Regency untuk item ${redemption.reward_item.nama_reward} DITOLAK. Alasan: ${redemption.alasan_penolakan}. Poin Anda tetap utuh.`;
    const telegramResult = await sendTelegramMessage(redemption.user.telegram_chat_id, pesan);

    return res.json({
      success: true,
      message: 'Penukaran reward ditolak.',
      data: redemption,
      telegram: telegramResult,
    });
  } catch (err) {
    console.error('rejectRedemption error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal menolak penukaran reward.',
    });
  }
};

module.exports = {
  createRedemption,
  getRedemptions,
  cancelRedemption,
  approveRedemption,
  rejectRedemption,
};