import express from 'express';
import authenticateToken from '../middleware/authMiddleware.js';
import { submitReview } from '../controllers/reviewController.js';

const router = express.Router();

router.post('/', authenticateToken, submitReview);

export default router;
