const express = require('express');
const router = express.Router();
const {
  createDeposit,
  getDeposits,
  cancelDeposit,
  approveDeposit,
} = require('../controllers/depositController');
const { verifyToken, verifyRole } = require('../middlewares/authMiddleware');

/**
 * @swagger
 * /api/deposits:
 *   post:
 *     summary: Ajukan setoran sampah baru (Nasabah)
 *     tags: [Deposits]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [category_id, estimasi_berat_kg]
 *             properties:
 *               category_id:
 *                 type: integer
 *                 example: 1
 *               estimasi_berat_kg:
 *                 type: number
 *                 example: 4.5
 *               catatan:
 *                 type: string
 *                 example: Botol plastik bersih dalam karung
 *     responses:
 *       201:
 *         description: Pengajuan setoran berhasil dikirim
 *       400:
 *         description: Input tidak valid
 *       404:
 *         description: Kategori sampah tidak ditemukan
 */
router.post('/', verifyToken, verifyRole('nasabah'), createDeposit);

/**
 * @swagger
 * /api/deposits:
 *   get:
 *     summary: Ambil riwayat setoran (Admin semua data; Nasabah milik sendiri)
 *     tags: [Deposits]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [Menunggu, Selesai, Dibatalkan]
 *         description: Filter berdasarkan status setoran
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Cari berdasarkan catatan, nama nasabah, atau kategori
 *     responses:
 *       200:
 *         description: Riwayat setoran berhasil dimuat
 */
router.get('/', verifyToken, getDeposits);

/**
 * @swagger
 * /api/deposits/{id}/cancel:
 *   patch:
 *     summary: Batalkan pengajuan setoran yang masih Menunggu (Nasabah)
 *     tags: [Deposits]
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
 *         description: Pengajuan setoran berhasil dibatalkan
 *       400:
 *         description: Setoran tidak ditemukan atau tidak dapat dibatalkan
 */
router.patch('/:id/cancel', verifyToken, verifyRole('nasabah'), cancelDeposit);

/**
 * @swagger
 * /api/deposits/{id}/approve:
 *   patch:
 *     summary: Verifikasi setoran dan input berat aktual (Admin)
 *     tags: [Deposits]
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
 *             required: [berat_aktual_kg]
 *             properties:
 *               berat_aktual_kg:
 *                 type: number
 *                 example: 5.0
 *     responses:
 *       200:
 *         description: Setoran diverifikasi dan poin nasabah bertambah
 *       400:
 *         description: Berat aktual tidak valid atau setoran sudah diproses
 *       404:
 *         description: Data setoran tidak ditemukan
 */
router.patch('/:id/approve', verifyToken, verifyRole('admin'), approveDeposit);

module.exports = router;