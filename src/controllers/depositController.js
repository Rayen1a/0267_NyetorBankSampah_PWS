const { Op } = require('sequelize');
const { sequelize, Deposit, User, TrashCategory } = require('../models');

// POST /api/deposits (Nasabah)
const createDeposit = async (req, res) => {
  try {
    const { category_id, estimasi_berat_kg, catatan } = req.body;
    const catId = Number(category_id);
    const estBerat = Number(estimasi_berat_kg);

    if (!Number.isInteger(catId) || catId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Silakan pilih kategori sampah terlebih dahulu.',
      });
    }
    if (Number.isNaN(estBerat) || estBerat <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Estimasi berat harus berupa angka lebih dari 0 kg.',
      });
    }

    const catCheck = await TrashCategory.findByPk(catId);
    if (!catCheck) {
      return res.status(404).json({
        success: false,
        message: 'Kategori sampah tidak ditemukan.',
      });
    }

    const deposit = await Deposit.create({
      user_id: req.user.id,
      category_id: catId,
      estimasi_berat_kg: estBerat,
      catatan: catatan ? catatan.trim() : null,
      status: 'Menunggu',
    });

    return res.status(201).json({
      success: true,
      message: 'Pengajuan setoran berhasil dikirim.',
      data: deposit,
    });
  } catch (err) {
    console.error('createDeposit error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengajukan setoran sampah.',
    });
  }
};

// GET /api/deposits?status=...&search=... (Admin: semua; Nasabah: milik sendiri)
const getDeposits = async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const statusFilter = (req.query.status || '').trim();
    const search = (req.query.search || '').trim();

    const whereClause = {};
    if (!isAdmin) whereClause.user_id = req.user.id;
    if (statusFilter) whereClause.status = statusFilter;

    if (search) {
      whereClause[Op.or] = [
        { catatan: { [Op.iLike]: `%${search}%` } },
        { '$user.nama$': { [Op.iLike]: `%${search}%` } },
        { '$category.nama_kategori$': { [Op.iLike]: `%${search}%` } },
      ];
    }

    const deposits = await Deposit.findAll({
      where: whereClause,
      include: [
        { model: User, as: 'user', attributes: ['id', 'nama', 'blok_rumah'] },
        { model: TrashCategory, as: 'category', attributes: ['id', 'nama_kategori', 'poin_per_kg'] },
      ],
      order: [['created_at', 'DESC']],
    });

    const data = deposits.map((dep) => {
      const json = dep.toJSON();
      return {
        ...json,
        nama_nasabah: json.user ? json.user.nama : null,
        blok_rumah: json.user ? json.user.blok_rumah : null,
        nama_kategori: json.category ? json.category.nama_kategori : null,
        poin_per_kg: json.category ? json.category.poin_per_kg : null,
        estimasi_berat_kg: parseFloat(json.estimasi_berat_kg),
        berat_aktual_kg: json.berat_aktual_kg !== null ? parseFloat(json.berat_aktual_kg) : null,
      };
    });

    return res.json({ success: true, data });
  } catch (err) {
    console.error('getDeposits error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat riwayat setoran.',
    });
  }
};

// PATCH /api/deposits/:id/cancel (Nasabah, hanya jika status Menunggu)
const cancelDeposit = async (req, res) => {
  try {
    const { id } = req.params;
    const deposit = await Deposit.findOne({
      where: { id, user_id: req.user.id, status: 'Menunggu' },
    });

    if (!deposit) {
      return res.status(400).json({
        success: false,
        message: 'Setoran tidak ditemukan atau tidak dapat dibatalkan.',
      });
    }

    await deposit.update({ status: 'Dibatalkan' });
    return res.json({
      success: true,
      message: 'Pengajuan setoran dibatalkan.',
      data: deposit,
    });
  } catch (err) {
    console.error('cancelDeposit error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal membatalkan setoran.',
    });
  }
};

// PATCH /api/deposits/:id/approve (Admin — atomik dengan sequelize.transaction)
const approveDeposit = async (req, res) => {
  const { id } = req.params;
  const beratAktual = Number(req.body.berat_aktual_kg);

  if (Number.isNaN(beratAktual) || beratAktual <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Berat aktual penimbangan harus lebih dari 0 kg.',
    });
  }

  const t = await sequelize.transaction();
  try {
    const deposit = await Deposit.findByPk(id, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!deposit) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Data setoran tidak ditemukan.' });
    }

    if (deposit.status !== 'Menunggu') {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: `Setoran sudah berstatus '${deposit.status}' dan tidak dapat diverifikasi ulang.`,
      });
    }

    const category = await TrashCategory.findByPk(deposit.category_id, {
      attributes: ['poin_per_kg'],
      transaction: t,
    });

    if (!category) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Kategori sampah tidak ditemukan.' });
    }

    const poinDidapat = Math.round(beratAktual * category.poin_per_kg);

    await deposit.update(
      {
        berat_aktual_kg: beratAktual,
        poin_didapat: poinDidapat,
        status: 'Selesai',
      },
      { transaction: t }
    );

    const user = await User.findByPk(deposit.user_id, { transaction: t, lock: t.LOCK.UPDATE });
    await user.update(
      {
        total_poin: user.total_poin + poinDidapat,
        total_berat_kg: parseFloat(user.total_berat_kg) + beratAktual,
      },
      { transaction: t }
    );

    await t.commit();
    return res.json({
      success: true,
      message: 'Setoran berhasil diverifikasi dan poin telah ditambahkan.',
      data: {
        deposit,
        user: {
          id: user.id,
          nama: user.nama,
          total_poin: user.total_poin,
          total_berat_kg: parseFloat(user.total_berat_kg),
        },
      },
    });
  } catch (err) {
    await t.rollback();
    console.error('approveDeposit error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal memverifikasi setoran.',
    });
  }
};

module.exports = { createDeposit, getDeposits, cancelDeposit, approveDeposit };