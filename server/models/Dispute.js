import mongoose from 'mongoose';

const disputeSchema = new mongoose.Schema(
  {
    contractId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contract',
      required: true,
      index: true,
    },
    raisedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 240,
    },
    evidence: {
      type: String,
      default: '',
      trim: true,
      maxlength: 5000,
    },
    status: {
      type: String,
      enum: ['open', 'under_review', 'resolved'],
      default: 'open',
      index: true,
    },
    adminNote: {
      type: String,
      default: '',
      trim: true,
    },
    resolution: {
      type: String,
      enum: ['refund', 'release', 'split'],
      default: undefined,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true },
);

disputeSchema.index({ contractId: 1, status: 1 });

const Dispute = mongoose.model('Dispute', disputeSchema);

export default Dispute;
