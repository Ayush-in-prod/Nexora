import express from 'express';
import authenticateToken from '../middleware/authMiddleware.js';
import {
  acceptBid,
  getFreelancerBids,
  getJobBids,
  rejectBid,
  submitBid,
  withdrawBid,
} from '../controllers/bidController.js';

const router = express.Router();

/**
 * Nested route pattern:
 * /api/jobs/:jobId/bids means bids are being handled in the context of one
 * specific parent job. It keeps URLs readable and makes ownership checks clear.
 */
router.post('/jobs/:jobId/bids', authenticateToken, submitBid);
router.get('/jobs/:jobId/bids', authenticateToken, getJobBids);

router.get('/freelancer/bids', authenticateToken, getFreelancerBids);

router.put('/bids/:id/accept', authenticateToken, acceptBid);
router.put('/bids/:id/reject', authenticateToken, rejectBid);
router.delete('/bids/:id', authenticateToken, withdrawBid);

export default router;
