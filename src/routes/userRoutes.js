const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require('../controllers/userController');
const { verifyToken, verifyRole } = require('../middlewares/authMiddleware');

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Ambil semua data pengguna (Admin)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Cari berdasarkan nama, blok rumah, atau email
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [nasabah, admin]
 *         description: Filter berdasarkan role
 *     responses:
 *       200:
 *         description: Daftar pengguna berhasil dimuat
 *       403:
 *         description: Akses ditolak (khusus admin)
 */
router.get('/', verifyToken, verifyRole('admin'), getUsers);

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Ambil detail pengguna berdasarkan ID (Admin atau pemilik akun)
 *     tags: [Users]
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
 *         description: Detail pengguna berhasil dimuat
 *       403:
 *         description: Tidak memiliki akses
 *       404:
 *         description: Pengguna tidak ditemukan
 */
router.get('/:id', verifyToken, getUserById);

/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     summary: Perbarui profil pengguna (Admin atau pemilik akun)
 *     tags: [Users]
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
 *             properties:
 *               nama:
 *                 type: string
 *                 example: Raihan Alfakhri
 *               blok_rumah:
 *                 type: string
 *                 example: Blok B2 No. 10
 *               telegram_chat_id:
 *                 type: string
 *                 example: "123456789"
 *     responses:
 *       200:
 *         description: Profil berhasil diperbarui
 *       403:
 *         description: Tidak memiliki akses
 *       404:
 *         description: Pengguna tidak ditemukan
 */
router.put('/:id', verifyToken, updateUser);

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Hapus pengguna (Admin)
 *     tags: [Users]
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
 *         description: Pengguna berhasil dihapus
 *       400:
 *         description: Admin tidak dapat menghapus akun sendiri
 *       404:
 *         description: Pengguna tidak ditemukan
 *       409:
 *         description: Pengguna masih memiliki riwayat transaksi
 */
router.delete('/:id', verifyToken, verifyRole('admin'), deleteUser);

module.exports = router;