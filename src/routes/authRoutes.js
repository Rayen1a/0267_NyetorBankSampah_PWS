const express = require('express');
const router = express.Router();
const { register, login, refresh, getProfile } = require('../controllers/authController');
const { verifyToken } = require('../middlewares/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refresh);
router.get('/profile', verifyToken, getProfile);

module.exports = router;