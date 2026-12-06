import express from 'express';
import authenticateToken from '../middleware/authMiddleware.js';
import {
  getMessagesByContract,
  markContractMessagesRead,
} from '../controllers/messageController.js';

const router = express.Router();

router.get('/:contractId', authenticateToken, getMessagesByContract);
router.put('/:contractId/read', authenticateToken, markContractMessagesRead);

export default router;
