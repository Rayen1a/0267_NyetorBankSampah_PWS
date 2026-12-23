const { Op } = require('sequelize');
const { TrashCategory } = require('../models');

// GET /api/categories?search=...
const getCategories = async (req, res) => {
  try {
    const search = (req.query.search || '').trim();
    const whereClause = search
      ? { nama_kategori: { [Op.iLike]: `%${search}%` } }
      : {};

    const categories = await TrashCategory.findAll({
      where: whereClause,
      order: [['id', 'ASC']],
    });

    return res.json({ success: true, data: categories });
  } catch (err) {
    console.error('getCategories error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat kategori sampah.' });
  }
};

// POST /api/categories (Admin)
const createCategory = async (req, res) => {
  try {
    const { nama_kategori, poin_per_kg, deskripsi } = req.body;
    const poin = Number(poin_per_kg);

    if (!nama_kategori || !nama_kategori.trim() || !Number.isInteger(poin) || poin <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Nama kategori wajib diisi dan poin_per_kg harus bilangan bulat > 0.',
      });
    }

    const category = await TrashCategory.create({
      nama_kategori: nama_kategori.trim(),
      poin_per_kg: poin,
      deskripsi: deskripsi ? deskripsi.trim() : null,
    });

    return res.status(201).json({
      success: true,
      message: 'Kategori berhasil ditambahkan.',
      data: category,
    });
  } catch (err) {
    console.error('createCategory error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menambahkan kategori.' });
  }
};

// PUT /api/categories/:id (Admin)
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { nama_kategori, poin_per_kg, deskripsi } = req.body;
    const poin = Number(poin_per_kg);

    if (!nama_kategori || !nama_kategori.trim() || !Number.isInteger(poin) || poin <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Nama kategori wajib diisi dan poin_per_kg harus bilangan bulat > 0.',
      });
    }

    const category = await TrashCategory.findByPk(id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan.' });
    }

    await category.update({
      nama_kategori: nama_kategori.trim(),
      poin_per_kg: poin,
      deskripsi: deskripsi ? deskripsi.trim() : null,
    });

    return res.json({
      success: true,
      message: 'Kategori berhasil diperbarui.',
      data: category,
    });
  } catch (err) {
    console.error('updateCategory error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui kategori.' });
  }
};

// DELETE /api/categories/:id (Admin)
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await TrashCategory.findByPk(id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan.' });
    }

    await category.destroy();
    return res.json({ success: true, message: 'Kategori berhasil dihapus.' });
  } catch (err) {
    if (err.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({
        success: false,
        message: 'Kategori tidak dapat dihapus karena masih dipakai pada transaksi setoran.',
      });
    }
    console.error('deleteCategory error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menghapus kategori.' });
  }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };