import mongoose from 'mongoose';
import Contract from '../models/Contract.js';
import Dispute from '../models/Dispute.js';
import Transaction from '../models/Transaction.js';
import User from '../models/User.js';
import { createSystemMessage } from '../services/messageService.js';

const isSameId = (a, b) => String(a) === String(b);

const buildError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const isContractParty = (contract, userId) => (
  contract && (isSameId(contract.clientId, userId) || isSameId(contract.freelancerId, userId))
);

const runWithRollback = async (work) => {
  const session = await mongoose.startSession();

  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
};

const populateDispute = (query) => query
  .populate({ path: 'contractId', select: 'jobId clientId freelancerId totalAmount status escrowStatus' })
  .populate({ path: 'raisedBy', select: 'name email role profileImage' });

export const raiseDispute = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    const { contractId, reason, evidence = '' } = req.body;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    if (!contractId || !reason) return res.status(400).json({ error: 'contractId and reason are required' });

    const result = await runWithRollback(async (session) => {
      const contract = await Contract.findById(contractId).session(session);
      if (!contract) throw buildError('Contract not found', 404);
      if (!isContractParty(contract, userId)) throw buildError('Only contract parties can raise a dispute', 403);
      if (contract.status !== 'active' || contract.escrowStatus !== 'funded') {
        throw buildError('Disputes can only be raised on active contracts with funded escrow', 409);
      }

      const existingDispute = await Dispute.findOne({
        contractId,
        status: { $in: ['open', 'under_review'] },
      }).session(session);
      if (existingDispute) throw buildError('This contract already has an open dispute', 409);

      contract.status = 'disputed';
      contract.escrowStatus = 'disputed';
      await contract.save({ session });

      await Transaction.create(
        [{
          contractId,
          fromUserId: contract.clientId,
          toUserId: contract.freelancerId,
          amount: Number(contract.totalAmount || 0),
          type: 'dispute_hold',
          status: 'pending',
          notes: 'Escrow held while dispute is reviewed.',
        }],
        { session },
      );

      const [dispute] = await Dispute.create(
        [{
          contractId,
          raisedBy: userId,
          reason,
          evidence,
          status: 'open',
        }],
        { session },
      );

      const populatedDispute = await populateDispute(Dispute.findById(dispute._id).session(session));
      return { dispute: populatedDispute, contract };
    });

    await createSystemMessage({
      contractId,
      senderId: userId,
      content: 'A dispute was raised and escrow is now under review.',
    });

    return res.status(201).json(result);
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ error: 'This contract already has an open dispute' });
    }
    next(err);
  }
};

export const getContractDispute = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    const { contractId } = req.params;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const contract = await Contract.findById(contractId).select('clientId freelancerId');
    if (!isContractParty(contract, userId)) return res.status(403).json({ error: 'Only contract parties can view disputes' });

    const dispute = await populateDispute(
      Dispute.findOne({ contractId }).sort({ createdAt: -1 }),
    ).lean();

    return res.json({ dispute });
  } catch (err) {
    next(err);
  }
};

export const getAdminDisputes = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const admin = await User.findById(userId).select('role');
    if (!admin || admin.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });

    const disputes = await populateDispute(Dispute.find().sort({ createdAt: -1 })).lean();
    return res.json({ disputes });
  } catch (err) {
    next(err);
  }
};

export const resolveDispute = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const { resolution, adminNote = '' } = req.body;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    if (!['refund', 'release', 'split'].includes(resolution)) {
      return res.status(400).json({ error: 'Resolution must be refund, release, or split' });
    }

    const result = await runWithRollback(async (session) => {
      const admin = await User.findById(userId).session(session).select('role name');
      if (!admin || admin.role !== 'admin') throw buildError('Admin access required', 403);

      const dispute = await Dispute.findById(id).session(session);
      if (!dispute) throw buildError('Dispute not found', 404);
      if (dispute.status === 'resolved') throw buildError('Dispute is already resolved', 409);

      const contract = await Contract.findById(dispute.contractId).session(session);
      if (!contract) throw buildError('Contract not found', 404);
      if (contract.escrowStatus !== 'disputed') throw buildError('Escrow is not currently disputed', 409);

      const totalAmount = Number(contract.totalAmount || 0);
      const refundAmount = resolution === 'refund' ? totalAmount : resolution === 'split' ? Math.floor(totalAmount / 2) : 0;
      const releaseAmount = resolution === 'release' ? totalAmount : resolution === 'split' ? totalAmount - refundAmount : 0;

      if (refundAmount > 0) {
        await User.findByIdAndUpdate(contract.clientId, { $inc: { walletBalance: refundAmount } }, { session });
        await Transaction.create(
          [{
            contractId: contract._id,
            fromUserId: contract.freelancerId,
            toUserId: contract.clientId,
            amount: refundAmount,
            type: 'refund',
            status: 'completed',
            notes: `Admin dispute resolution: ${resolution}.`,
          }],
          { session },
        );
      }

      if (releaseAmount > 0) {
        await User.findByIdAndUpdate(contract.freelancerId, { $inc: { walletBalance: releaseAmount } }, { session });
        await Transaction.create(
          [{
            contractId: contract._id,
            fromUserId: contract.clientId,
            toUserId: contract.freelancerId,
            amount: releaseAmount,
            type: 'release',
            status: 'completed',
            notes: `Admin dispute resolution: ${resolution}.`,
          }],
          { session },
        );
      }

      contract.escrowStatus = resolution === 'refund' ? 'refunded' : resolution === 'split' ? 'split' : 'released';
      contract.status = resolution === 'refund' ? 'cancelled' : 'completed';
      contract.endDate = new Date();
      await contract.save({ session });

      dispute.status = 'resolved';
      dispute.resolution = resolution;
      dispute.adminNote = adminNote;
      await dispute.save({ session });

      const populatedDispute = await populateDispute(Dispute.findById(dispute._id).session(session));
      return { dispute: populatedDispute, contract };
    });

    await createSystemMessage({
      contractId: result.contract._id,
      senderId: userId,
      content: `Dispute resolved: ${resolution}.`,
    });

    return res.json(result);
  } catch (err) {
    next(err);
  }
};
