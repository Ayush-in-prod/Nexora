import mongoose from 'mongoose';

/**
 * Bid Model
 * Stores a freelancer proposal for a specific job.
 */
const bidSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true,
    },
    freelancerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    proposedRate: {
      type: Number,
      required: true,
      min: 1,
    },
    estimatedDays: {
      type: Number,
      required: true,
      min: 1,
    },
    coverLetter: {
      type: String,
      required: true,
      trim: true,
      minlength: 20,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'withdrawn'],
      default: 'pending',
      index: true,
    },
  },
  { timestamps: true },
);

// Enforces the business rule that one freelancer can bid only once per job.
bidSchema.index({ jobId: 1, freelancerId: 1 }, { unique: true });

const Bid = mongoose.model('Bid', bidSchema);

export default Bid;
