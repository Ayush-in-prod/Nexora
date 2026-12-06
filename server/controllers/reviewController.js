import mongoose from 'mongoose';
import Contract from '../models/Contract.js';
import Review from '../models/Review.js';

const isSameId = (a, b) => String(a) === String(b);

const getRevieweeId = (contract, reviewerId) => {
  if (isSameId(contract.clientId, reviewerId)) return contract.freelancerId;
  if (isSameId(contract.freelancerId, reviewerId)) return contract.clientId;
  return null;
};

export const submitReview = async (req, res, next) => {
  try {
    const reviewerId = req.user?.userId;
    const { contractId, rating, comment = '', tags = [] } = req.body;

    if (!reviewerId) return res.status(401).json({ error: 'Unauthorized' });
    if (!contractId) return res.status(400).json({ error: 'contractId is required' });

    const numericRating = Number(rating);
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ error: 'Rating must be an integer from 1 to 5' });
    }

    const contract = await Contract.findById(contractId).select('clientId freelancerId status escrowStatus');
    if (!contract) return res.status(404).json({ error: 'Contract not found' });
    if (contract.status !== 'completed') {
      return res.status(400).json({ error: 'Reviews can only be submitted after a contract is completed' });
    }

    const revieweeId = getRevieweeId(contract, reviewerId);
    if (!revieweeId) return res.status(403).json({ error: 'Only contract parties can review each other' });

    const allowedTags = ['on-time', 'professional', 'quality'];
    const cleanTags = Array.isArray(tags)
      ? tags.filter((tag) => allowedTags.includes(tag))
      : [];

    const review = await Review.create({
      contractId,
      reviewerId,
      revieweeId,
      rating: numericRating,
      comment,
      tags: cleanTags,
    });

    const populatedReview = await Review.findById(review._id)
      .populate({ path: 'reviewerId', select: 'name role profileImage' })
      .populate({ path: 'revieweeId', select: 'name role profileImage averageRating reviewCount' })
      .lean();

    return res.status(201).json({ review: populatedReview });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ error: 'You already reviewed this contract' });
    }
    next(err);
  }
};

export const getUserReviews = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [reviews, stats] = await Promise.all([
      Review.find({ revieweeId: id })
        .populate({ path: 'reviewerId', select: 'name role profileImage' })
        .populate({ path: 'contractId', select: 'jobId totalAmount status' })
        .sort({ createdAt: -1 })
        .lean(),
      Review.aggregate([
        { $match: { revieweeId: new mongoose.Types.ObjectId(id) } },
        {
          $group: {
            _id: '$revieweeId',
            averageRating: { $avg: '$rating' },
            reviewCount: { $sum: 1 },
          },
        },
      ]),
    ]);

    return res.json({
      reviews,
      averageRating: stats[0] ? Number(stats[0].averageRating.toFixed(2)) : 0,
      reviewCount: stats[0]?.reviewCount || 0,
    });
  } catch (err) {
    next(err);
  }
};
