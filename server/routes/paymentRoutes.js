import express from 'express';
import authenticateToken from '../middleware/authMiddleware.js';
import {
  addWalletMoney,
  fundEscrow,
  getPaymentHistory,
  refundPayment,
  releasePayment,
} from '../controllers/paymentController.js';

const router = express.Router();

router.post('/fund-escrow', authenticateToken, fundEscrow);
router.post('/wallet/add-money', authenticateToken, addWalletMoney);
router.post('/release/:contractId', authenticateToken, releasePayment);
router.post('/refund/:contractId', authenticateToken, refundPayment);
router.get('/history', authenticateToken, getPaymentHistory);

export default router;
