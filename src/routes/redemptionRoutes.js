const express = require('express');
const router = express.Router();
const {
  createRedemption,
  getRedemptions,
  cancelRedemption,
  approveRedemption,
  rejectRedemption,
} = require('../controllers/redemptionController');
const { verifyToken, verifyRole } = require('../middlewares/authMiddleware');

router.post('/', verifyToken, verifyRole('nasabah'), createRedemption);
router.get('/', verifyToken, getRedemptions);
router.patch('/:id/cancel', verifyToken, verifyRole('nasabah'), cancelRedemption);
router.patch('/:id/approve', verifyToken, verifyRole('admin'), approveRedemption);
router.patch('/:id/reject', verifyToken, verifyRole('admin'), rejectRedemption);

module.exports = router;