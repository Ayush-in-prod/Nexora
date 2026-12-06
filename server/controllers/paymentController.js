import mongoose from 'mongoose';
import Contract from '../models/Contract.js';
import Transaction from '../models/Transaction.js';
import User from '../models/User.js';
import { createSystemMessage } from '../services/messageService.js';

const isSameId = (a, b) => String(a) === String(b);

const buildPaymentError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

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

const populateTransaction = (query) => query
  .populate({ path: 'contractId', select: 'totalAmount status escrowStatus jobId' })
  .populate({ path: 'fromUserId', select: 'name email role' })
  .populate({ path: 'toUserId', select: 'name email role' })
  .sort({ createdAt: -1 });

const populateContract = (query) => query
  .populate({ path: 'jobId', select: 'title description budget budgetType deadline status requiredSkills' })
  .populate({ path: 'clientId', select: 'name companyName profileImage country city' })
  .populate({ path: 'freelancerId', select: 'name title profileImage skills hourlyRate country city' })
  .populate({ path: 'bidId', select: 'proposedRate estimatedDays coverLetter status' });

export const fundEscrow = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    const { contractId, notes = '' } = req.body;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    if (!contractId) return res.status(400).json({ error: 'contractId is required' });

    const result = await runWithRollback(async (session) => {
      const contract = await Contract.findById(contractId).session(session);
      if (!contract) throw buildPaymentError('Contract not found', 404);
      if (!isSameId(contract.clientId, userId)) throw buildPaymentError('Only the client can fund escrow', 403);
      if (contract.status !== 'active') throw buildPaymentError('Only active contracts can be funded');
      if (contract.escrowStatus !== 'unfunded') throw buildPaymentError('Escrow is not in an unfunded state', 409);

      const amount = Number(contract.totalAmount || 0);
      if (amount <= 0) throw buildPaymentError('Contract amount must be greater than zero');

      const client = await User.findOneAndUpdate(
        { _id: userId, walletBalance: { $gte: amount } },
        { $inc: { walletBalance: -amount } },
        { new: true, session },
      ).select('-password');

      if (!client) throw buildPaymentError('Insufficient wallet balance');

      const transition = await Contract.updateOne(
        { _id: contract._id, escrowStatus: 'unfunded' },
        { $set: { escrowStatus: 'funded' } },
        { session },
      );

      if (transition.modifiedCount !== 1) {
        throw buildPaymentError('Escrow state changed while funding. Please refresh and try again.', 409);
      }

      const [transaction] = await Transaction.create(
        [{
          contractId: contract._id,
          fromUserId: contract.clientId,
          toUserId: contract.freelancerId,
          amount,
          type: 'escrow_fund',
          status: 'completed',
          notes: notes || 'Client funded simulated escrow for this contract.',
        }],
        { session },
      );

      const updatedContract = await populateContract(Contract.findById(contract._id).session(session));
      return { transaction, contract: updatedContract, user: client };
    });

    await createSystemMessage({
      contractId: result.contract._id,
      senderId: result.user._id,
      content: 'Escrow funded for this contract.',
    });

    return res.status(201).json(result);
  } catch (err) {
    next(err);
  }
};

export const releasePayment = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    const { contractId } = req.params;
    const { notes = '' } = req.body;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const result = await runWithRollback(async (session) => {
      const contract = await Contract.findById(contractId).session(session);
      if (!contract) throw buildPaymentError('Contract not found', 404);
      if (!isSameId(contract.clientId, userId)) throw buildPaymentError('Only the client can release funds', 403);
      if (contract.escrowStatus !== 'funded') throw buildPaymentError('Escrow must be funded before release', 409);
      if (!contract.milestones.length || !contract.milestones.every((milestone) => milestone.status === 'completed')) {
        throw buildPaymentError('All milestones must be completed before funds can be released', 409);
      }

      const amount = Number(contract.totalAmount || 0);
      const freelancer = await User.findByIdAndUpdate(
        contract.freelancerId,
        { $inc: { walletBalance: amount } },
        { new: true, session },
      ).select('-password');

      if (!freelancer) throw buildPaymentError('Freelancer not found', 404);

      contract.escrowStatus = 'released';
      contract.status = 'completed';
      contract.endDate = new Date();
      await contract.save({ session });

      const [transaction] = await Transaction.create(
        [{
          contractId: contract._id,
          fromUserId: contract.clientId,
          toUserId: contract.freelancerId,
          amount,
          type: 'release',
          status: 'completed',
          notes: notes || 'Client approved the work and released simulated escrow.',
        }],
        { session },
      );

      const currentUser = await User.findById(userId).session(session).select('-password');
      const updatedContract = await populateContract(Contract.findById(contract._id).session(session));
      return { transaction, contract: updatedContract, user: currentUser, recipient: freelancer };
    });

    await createSystemMessage({
      contractId: result.contract._id,
      senderId: result.user._id,
      content: 'Payment released to the freelancer.',
    });

    return res.json(result);
  } catch (err) {
    next(err);
  }
};

export const refundPayment = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    const { contractId } = req.params;
    const { notes = '' } = req.body;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const result = await runWithRollback(async (session) => {
      const admin = await User.findById(userId).session(session);
      if (!admin) throw buildPaymentError('User not found', 404);
      if (admin.role !== 'admin') throw buildPaymentError('Only admins can refund escrow', 403);

      const contract = await Contract.findById(contractId).session(session);
      if (!contract) throw buildPaymentError('Contract not found', 404);
      if (!['funded', 'disputed'].includes(contract.escrowStatus)) {
        throw buildPaymentError('Only funded or disputed escrow can be refunded', 409);
      }

      const amount = Number(contract.totalAmount || 0);
      const client = await User.findByIdAndUpdate(
        contract.clientId,
        { $inc: { walletBalance: amount } },
        { new: true, session },
      ).select('-password');

      if (!client) throw buildPaymentError('Client not found', 404);

      contract.escrowStatus = 'refunded';
      contract.status = 'cancelled';
      contract.endDate = new Date();
      await contract.save({ session });

      const [transaction] = await Transaction.create(
        [{
          contractId: contract._id,
          fromUserId: contract.freelancerId,
          toUserId: contract.clientId,
          amount,
          type: 'refund',
          status: 'completed',
          notes: notes || 'Admin refunded simulated escrow to the client after dispute review.',
        }],
        { session },
      );

      const updatedContract = await populateContract(Contract.findById(contract._id).session(session));
      return { transaction, contract: updatedContract, user: admin, recipient: client };
    });

    await createSystemMessage({
      contractId: result.contract._id,
      senderId: result.user._id,
      content: 'Escrow refunded to the client after review.',
    });

    return res.json(result);
  } catch (err) {
    next(err);
  }
};

export const addWalletMoney = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    const amount = Number(req.body.amount || 0);

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    if (!Number.isFinite(amount) || amount < 100) {
      return res.status(400).json({ error: 'Minimum top-up amount is ₹100' });
    }
    if (amount > 100000) {
      return res.status(400).json({ error: 'Maximum top-up amount is ₹100000' });
    }

    const result = await runWithRollback(async (session) => {
      const user = await User.findById(userId).session(session);
      if (!user) throw buildPaymentError('User not found', 404);
      if (user.role !== 'client') throw buildPaymentError('Only clients can add money to wallet', 403);

      user.walletBalance = Number(user.walletBalance || 0) + amount;
      await user.save({ session });

      const [transaction] = await Transaction.create(
        [{
          fromUserId: user._id,
          toUserId: user._id,
          amount,
          type: 'wallet_top_up',
          status: 'completed',
          notes: 'Client added money to wallet.',
        }],
        { session },
      );

      const updatedUser = await User.findById(userId).session(session).select('-password');
      return { transaction, user: updatedUser };
    });

    return res.status(201).json(result);
  } catch (err) {
    next(err);
  }
};

export const getPaymentHistory = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const transactions = await populateTransaction(
      Transaction.find({
        $or: [{ fromUserId: userId }, { toUserId: userId }],
      }),
    ).lean();

    return res.json({ transactions });
  } catch (err) {
    next(err);
  }
};
