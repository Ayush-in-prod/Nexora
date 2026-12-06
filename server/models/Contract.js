import mongoose from 'mongoose';

const milestoneSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    amount: { type: Number, required: true, min: 0 },
    dueDate: { type: Date, default: null },
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'completed', 'disputed'],
      default: 'pending',
    },
  },
  { timestamps: true },
);

/**
 * Contract Model
 * A contract is created when a client accepts a bid. Milestones split one
 * larger payment into smaller checkpoints so both sides can verify progress
 * before the full project value is released.
 */
const contractSchema = new mongoose.Schema(
  {
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true, index: true },
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    freelancerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    bidId: { type: mongoose.Schema.Types.ObjectId, ref: 'Bid', required: true, unique: true },
    milestones: { type: [milestoneSchema], default: [] },
    totalAmount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['active', 'completed', 'disputed', 'cancelled'],
      default: 'active',
      index: true,
    },
    escrowStatus: {
      type: String,
      enum: ['unfunded', 'funded', 'released', 'refunded', 'disputed', 'split'],
      default: 'unfunded',
      index: true,
    },
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date, default: null },
    terms: { type: String, required: true },
  },
  { timestamps: true },
);

contractSchema.index({ clientId: 1, status: 1 });
contractSchema.index({ freelancerId: 1, status: 1 });

const Contract = mongoose.model('Contract', contractSchema);

export default Contract;
