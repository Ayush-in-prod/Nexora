import express from 'express';
import authenticateToken from '../middleware/authMiddleware.js';
import {
  getContractDispute,
  raiseDispute,
} from '../controllers/disputeController.js';

const router = express.Router();

router.post('/', authenticateToken, raiseDispute);
router.get('/contract/:contractId', authenticateToken, getContractDispute);

export default router;
