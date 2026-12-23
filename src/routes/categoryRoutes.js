const express = require('express');
const router = express.Router();
const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { verifyToken, verifyRole } = require('../middlewares/authMiddleware');

/**
 * @swagger
 * /api/categories:
 *   get:
 *     summary: Ambil daftar kategori sampah
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Cari berdasarkan nama kategori
 *     responses:
 *       200:
 *         description: Daftar kategori berhasil dimuat
 */
router.get('/', verifyToken, getCategories);

/**
 * @swagger
 * /api/categories:
 *   post:
 *     summary: Tambah kategori sampah baru (Admin)
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nama_kategori, poin_per_kg]
 *             properties:
 *               nama_kategori:
 *                 type: string
 *                 example: Botol Plastik PET
 *               poin_per_kg:
 *                 type: integer
 *                 example: 300
 *               deskripsi:
 *                 type: string
 *                 example: Botol air mineral bersih tanpa tutup
 *     responses:
 *       201:
 *         description: Kategori berhasil ditambahkan
 *       400:
 *         description: Input tidak valid
 */
router.post('/', verifyToken, verifyRole('admin'), createCategory);

/**
 * @swagger
 * /api/categories/{id}:
 *   put:
 *     summary: Perbarui kategori sampah (Admin)
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nama_kategori, poin_per_kg]
 *             properties:
 *               nama_kategori:
 *                 type: string
 *               poin_per_kg:
 *                 type: integer
 *               deskripsi:
 *                 type: string
 *     responses:
 *       200:
 *         description: Kategori berhasil diperbarui
 *       404:
 *         description: Kategori tidak ditemukan
 */
router.put('/:id', verifyToken, verifyRole('admin'), updateCategory);

/**
 * @swagger
 * /api/categories/{id}:
 *   delete:
 *     summary: Hapus kategori sampah (Admin)
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Kategori berhasil dihapus
 *       404:
 *         description: Kategori tidak ditemukan
 *       409:
 *         description: Kategori masih dipakai pada transaksi setoran
 */
router.delete('/:id', verifyToken, verifyRole('admin'), deleteCategory);

module.exports = router;