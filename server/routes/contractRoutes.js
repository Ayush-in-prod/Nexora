import express from 'express';
import authenticateToken from '../middleware/authMiddleware.js';
import {
  createContract,
  getContractById,
  getMyContracts,
  updateMilestoneStatus,
} from '../controllers/contractController.js';

const router = express.Router();

router.post('/', authenticateToken, createContract);
router.get('/my', authenticateToken, getMyContracts);
router.get('/:id', authenticateToken, getContractById);
router.put('/:id/milestone/:milestoneId', authenticateToken, updateMilestoneStatus);

export default router;
