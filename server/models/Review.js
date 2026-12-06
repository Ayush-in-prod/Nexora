import mongoose from 'mongoose';
import User from './User.js';

const reviewSchema = new mongoose.Schema(
  {
    contractId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contract',
      required: true,
      index: true,
    },
    reviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    revieweeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      default: '',
      trim: true,
      maxlength: 2000,
    },
    tags: {
      type: [String],
      enum: ['on-time', 'professional', 'quality'],
      default: [],
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true },
);

reviewSchema.index({ contractId: 1, reviewerId: 1 }, { unique: true });

reviewSchema.statics.recalculateUserRating = async function (userId) {
  const [stats] = await this.aggregate([
    { $match: { revieweeId: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$revieweeId',
        averageRating: { $avg: '$rating' },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  await User.findByIdAndUpdate(userId, {
    averageRating: stats ? Number(stats.averageRating.toFixed(2)) : 0,
    reviewCount: stats?.reviewCount || 0,
  });
};

reviewSchema.post('save', async function () {
  await this.constructor.recalculateUserRating(this.revieweeId);
});

const Review = mongoose.model('Review', reviewSchema);

export default Review;
