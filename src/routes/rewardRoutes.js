const express = require('express');
const router = express.Router();
const {
  getRewards,
  createReward,
  updateReward,
  deleteReward,
} = require('../controllers/rewardController');
const { verifyToken, verifyRole } = require('../middlewares/authMiddleware');

/**
 * @swagger
 * /api/rewards:
 *   get:
 *     summary: Ambil katalog reward/hadiah
 *     tags: [Rewards]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Cari berdasarkan nama reward
 *     responses:
 *       200:
 *         description: Daftar reward berhasil dimuat
 */
router.get('/', verifyToken, getRewards);

/**
 * @swagger
 * /api/rewards:
 *   post:
 *     summary: Tambah item reward baru (Admin)
 *     tags: [Rewards]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nama_reward, poin_dibutuhkan, stok]
 *             properties:
 *               nama_reward:
 *                 type: string
 *                 example: Minyak Goreng 1L
 *               poin_dibutuhkan:
 *                 type: integer
 *                 example: 1500
 *               stok:
 *                 type: integer
 *                 example: 10
 *               deskripsi:
 *                 type: string
 *                 example: Minyak goreng kemasan pouch 1 liter
 *     responses:
 *       201:
 *         description: Reward berhasil ditambahkan
 *       400:
 *         description: Input tidak valid
 */
router.post('/', verifyToken, verifyRole('admin'), createReward);

/**
 * @swagger
 * /api/rewards/{id}:
 *   put:
 *     summary: Perbarui item reward (Admin)
 *     tags: [Rewards]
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
 *             required: [nama_reward, poin_dibutuhkan, stok]
 *             properties:
 *               nama_reward:
 *                 type: string
 *               poin_dibutuhkan:
 *                 type: integer
 *               stok:
 *                 type: integer
 *               deskripsi:
 *                 type: string
 *     responses:
 *       200:
 *         description: Reward berhasil diperbarui
 *       404:
 *         description: Reward tidak ditemukan
 */
router.put('/:id', verifyToken, verifyRole('admin'), updateReward);

/**
 * @swagger
 * /api/rewards/{id}:
 *   delete:
 *     summary: Hapus item reward (Admin)
 *     tags: [Rewards]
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
 *         description: Reward berhasil dihapus
 *       404:
 *         description: Reward tidak ditemukan
 *       409:
 *         description: Reward masih dipakai pada riwayat penukaran
 */
router.delete('/:id', verifyToken, verifyRole('admin'), deleteReward);

module.exports = router;