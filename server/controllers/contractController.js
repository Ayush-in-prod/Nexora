import Contract from '../models/Contract.js';
import mongoose from 'mongoose';
import Bid from '../models/Bid.js';
import Job from '../models/Job.js';
import Transaction from '../models/Transaction.js';
import Message from '../models/Message.js';
import { createSystemMessage } from '../services/messageService.js';

const isSameId = (a, b) => String(a) === String(b);

export const generateContractTerms = (job, bid) => {
  const amount = Number(bid.proposedRate || 0);
  const days = Number(bid.estimatedDays || 0);
  const dueDate = days > 0
    ? new Date(Date.now() + days * 24 * 60 * 60 * 1000).toLocaleDateString()
    : 'the agreed timeline';

  return `This contract confirms that the client has accepted the freelancer's proposal for "${job.title}". The freelancer will complete the project described in the job post for a total amount of ₹${amount}. The estimated delivery timeline is ${days || 'the agreed number of'} day${days === 1 ? '' : 's'}, with work expected by ${dueDate}. Payment is organized into milestones so the client can review progress and the freelancer can receive payment in trusted stages.`;
};

const buildDefaultMilestones = (job, bid) => {
  const totalAmount = Number(bid.proposedRate || 0);
  const estimatedDays = Math.max(1, Number(bid.estimatedDays || 1));
  const now = Date.now();
  const firstDueDate = new Date(now + Math.ceil(estimatedDays / 2) * 24 * 60 * 60 * 1000);
  const finalDueDate = new Date(now + estimatedDays * 24 * 60 * 60 * 1000);

  if (totalAmount <= 1) {
    return [{
      title: 'Project Delivery',
      description: `Complete the agreed scope for ${job.title}.`,
      amount: totalAmount,
      dueDate: finalDueDate,
      status: 'pending',
    }];
  }

  const firstAmount = Math.round(totalAmount * 0.4);
  const finalAmount = totalAmount - firstAmount;

  return [
    {
      title: 'Initial Delivery',
      description: 'Share the first working version or agreed project checkpoint.',
      amount: firstAmount,
      dueDate: firstDueDate,
      status: 'pending',
    },
    {
      title: 'Final Delivery',
      description: 'Complete final revisions and hand over the finished project.',
      amount: finalAmount,
      dueDate: finalDueDate,
      status: 'pending',
    },
  ];
};

export const createContractFromAcceptedBid = async ({ bid, job, session }) => {
  const existingContract = await Contract.findOne({ bidId: bid._id }).session(session);
  if (existingContract) return existingContract;

  const [contract] = await Contract.create(
    [{
      jobId: job._id,
      clientId: job.clientId,
      freelancerId: bid.freelancerId,
      bidId: bid._id,
      milestones: buildDefaultMilestones(job, bid),
      totalAmount: Number(bid.proposedRate || 0),
      status: 'active',
      startDate: new Date(),
      terms: generateContractTerms(job, bid),
    }],
    { session },
  );

  return contract;
};

const populateContract = (query) => query
  .populate({ path: 'jobId', select: 'title description budget budgetType deadline status requiredSkills' })
  .populate({ path: 'clientId', select: 'name companyName profileImage country city' })
  .populate({ path: 'freelancerId', select: 'name title profileImage skills hourlyRate country city' })
  .populate({ path: 'bidId', select: 'proposedRate estimatedDays coverLetter status' });

const ensureContractParty = (contract, userId) => {
  if (!contract) {
    const error = new Error('Contract not found');
    error.statusCode = 404;
    throw error;
  }

  if (!isSameId(contract.clientId?._id || contract.clientId, userId) && !isSameId(contract.freelancerId?._id || contract.freelancerId, userId)) {
    const error = new Error('Only contract parties can view or update this contract');
    error.statusCode = 403;
    throw error;
  }
};

export const createContract = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    const { bidId } = req.body;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    if (!bidId) return res.status(400).json({ error: 'bidId is required' });

    const bid = await Bid.findById(bidId);
    if (!bid) return res.status(404).json({ error: 'Bid not found' });
    if (bid.status !== 'accepted') return res.status(400).json({ error: 'Only accepted bids can become contracts' });

    const job = await Job.findById(bid.jobId);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    if (!isSameId(job.clientId, userId)) return res.status(403).json({ error: 'Only the job owner can create this contract' });

    const contract = await createContractFromAcceptedBid({ bid, job });
    const populatedContract = await populateContract(Contract.findById(contract._id)).lean();

    return res.status(201).json({ contract: populatedContract });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ error: 'Contract already exists for this bid' });
    }
    next(err);
  }
};

export const getContractById = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const contract = await populateContract(Contract.findById(req.params.id)).lean();
    ensureContractParty(contract, userId);

    return res.json({ contract });
  } catch (err) {
    next(err);
  }
};

export const getMyContracts = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const contracts = await populateContract(
      Contract.find({
        $or: [{ clientId: userId }, { freelancerId: userId }],
      }).sort({ createdAt: -1 }),
    ).lean();

    const unreadCounts = await Message.aggregate([
      {
        $match: {
          contractId: { $in: contracts.map((contract) => contract._id) },
          senderId: { $ne: new mongoose.Types.ObjectId(userId) },
          isRead: false,
        },
      },
      { $group: { _id: '$contractId', count: { $sum: 1 } } },
    ]);

    const unreadByContractId = new Map(unreadCounts.map((item) => [String(item._id), item.count]));
    const contractsWithUnreadCounts = contracts.map((contract) => ({
      ...contract,
      unreadMessageCount: unreadByContractId.get(String(contract._id)) || 0,
    }));

    return res.json({ contracts: contractsWithUnreadCounts });
  } catch (err) {
    next(err);
  }
};

export const updateMilestoneStatus = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    const { id, milestoneId } = req.params;
    const { status } = req.body;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const allowedStatuses = ['pending', 'in-progress', 'completed', 'disputed'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid milestone status' });
    }

    const contract = await Contract.findById(id);
    ensureContractParty(contract, userId);

    if (!['active', 'disputed'].includes(contract.status)) {
      return res.status(400).json({ error: 'Only active or disputed contracts can be updated' });
    }

    const milestone = contract.milestones.id(milestoneId);
    if (!milestone) return res.status(404).json({ error: 'Milestone not found' });

    milestone.status = status;

    if (status === 'disputed') {
      contract.status = 'disputed';
      if (contract.escrowStatus === 'funded') {
        contract.escrowStatus = 'disputed';
      }
    } else if (contract.status === 'disputed' && contract.milestones.every((item) => item.status !== 'disputed')) {
      contract.status = 'active';
    }

    await contract.save();

    if (status === 'completed') {
      await createSystemMessage({
        contractId: contract._id,
        senderId: userId,
        content: `Milestone marked complete: ${milestone.title}`,
      });
    }

    if (status === 'disputed') {
      const existingHold = await Transaction.findOne({
        contractId: contract._id,
        type: 'dispute_hold',
        status: 'pending',
      });

      if (!existingHold) {
        await Transaction.create({
          contractId: contract._id,
          fromUserId: contract.clientId,
          toUserId: contract.freelancerId,
          amount: Number(contract.totalAmount || 0),
          type: 'dispute_hold',
          status: 'pending',
          notes: 'Funded escrow moved into dispute hold until admin resolution.',
        });
      }
    }

    const populatedContract = await populateContract(Contract.findById(contract._id)).lean();
    return res.json({ contract: populatedContract });
  } catch (err) {
    next(err);
  }
};
