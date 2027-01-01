const express = require('express');
const router = express.Router();
const { register, login, refresh, getProfile, updateProfile } = require('../controllers/authController');
const { verifyToken } = require('../middlewares/authMiddleware');

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Registrasi akun nasabah baru
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nama, blok_rumah, email, password, telegram_chat_id]
 *             properties:
 *               nama:
 *                 type: string
 *                 example: Raihan Alfakhri
 *               blok_rumah:
 *                 type: string
 *                 example: Blok A1 No. 5
 *               email:
 *                 type: string
 *                 example: raihan@gmail.com
 *               password:
 *                 type: string
 *                 example: password123
 *               telegram_chat_id:
 *                 type: string
 *                 example: "123456789"
 *     responses:
 *       201:
 *         description: Pendaftaran berhasil
 *       400:
 *         description: Input tidak valid
 *       409:
 *         description: Email sudah terdaftar
 */
router.post('/register', register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login pengguna dan dapatkan Access Token + Refresh Token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 example: raihan@gmail.com
 *               password:
 *                 type: string
 *                 example: password123
 *     responses:
 *       200:
 *         description: Login berhasil
 *       400:
 *         description: Email atau password kosong
 *       401:
 *         description: Email atau password salah
 */
router.post('/login', login);

/**
 * @swagger
 * /api/auth/refresh:
 *   post:
 *     summary: Perbarui Access Token menggunakan Refresh Token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken:
 *                 type: string
 *     responses:
 *       200:
 *         description: Token berhasil diperbarui
 *       401:
 *         description: Refresh token tidak valid atau kedaluwarsa
 */
router.post('/refresh', refresh);

/**
 * @swagger
 * /api/auth/profile:
 *   get:
 *     summary: Ambil profil pengguna yang sedang login
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Data profil berhasil diambil
 *       401:
 *         description: Token tidak valid atau tidak dikirim
 */
router.get('/profile', verifyToken, getProfile);

// ... route register, login, refresh, get profile yang sudah ada ...
/**
 * @swagger
 * /api/auth/profile:
 *   put:
 *     summary: Perbarui profil pengguna yang sedang login
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nama, blok_rumah, telegram_chat_id]
 *             properties:
 *               nama:
 *                 type: string
 *                 example: Raihan Alfakhri
 *               blok_rumah:
 *                 type: string
 *                 example: Blok A1 No. 5
 *               telegram_chat_id:
 *                 type: string
 *                 example: "123456789"
 *     responses:
 *       200:
 *         description: Profil berhasil diperbarui
 *       400:
 *         description: Input tidak valid
 *       401:
 *         description: Token tidak valid atau tidak dikirim
 */
router.put('/profile', verifyToken, updateProfile);

module.exports = router;