import express from 'express';
import authenticateToken from '../middleware/authMiddleware.js';
import {
  getAdminDisputes,
  resolveDispute,
} from '../controllers/disputeController.js';

const router = express.Router();

router.get('/disputes', authenticateToken, getAdminDisputes);
router.put('/disputes/:id/resolve', authenticateToken, resolveDispute);

export default router;
