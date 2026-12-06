import mongoose from 'mongoose';
import Bid from '../models/Bid.js';
import Job from '../models/Job.js';
import User from '../models/User.js';
import { createContractFromAcceptedBid } from './contractController.js';

const isSameId = (a, b) => String(a) === String(b);

const ensureJobOwner = async (jobId, userId) => {
  const job = await Job.findById(jobId);
  if (!job) {
    const error = new Error('Job not found');
    error.statusCode = 404;
    throw error;
  }

  if (!isSameId(job.clientId, userId)) {
    const error = new Error('Only the job owner can view or manage these bids');
    error.statusCode = 403;
    throw error;
  }

  return job;
};

const getActor = async (userId) => {
  const actor = await User.findById(userId);
  if (!actor) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  return actor;
};

/**
 * POST /api/jobs/:jobId/bids
 * Business logic belongs in controllers because controllers sit between routes
 * and models: routes stay thin, models describe data shape, controllers enforce
 * app-specific rules like one bid per freelancer and no bidding on your own job.
 */
export const submitBid = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    const { jobId } = req.params;
    const { proposedRate, estimatedDays, coverLetter } = req.body;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const actor = await getActor(userId);
    if (actor.role !== 'freelancer') {
      return res.status(403).json({ error: 'Only freelancers can submit bids' });
    }

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ error: 'Job not found' });

    if (isSameId(job.clientId, userId)) {
      return res.status(400).json({ error: "You can't bid on your own job" });
    }

    if (job.status !== 'open') {
      return res.status(400).json({ error: "You can't bid on a closed job" });
    }

    const existingBid = await Bid.findOne({ jobId, freelancerId: userId });
    if (existingBid) {
      return res.status(409).json({ error: 'You already submitted a bid for this job' });
    }

    const bid = await Bid.create({
      jobId,
      freelancerId: userId,
      proposedRate: Number(proposedRate),
      estimatedDays: Number(estimatedDays),
      coverLetter,
    });

    const populatedBid = await Bid.findById(bid._id)
      .populate({ path: 'freelancerId', select: 'name title profileImage skills hourlyRate country city' })
      .lean();

    return res.status(201).json({ bid: populatedBid });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ error: 'You already submitted a bid for this job' });
    }
    next(err);
  }
};

export const getJobBids = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    const { jobId } = req.params;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    await ensureJobOwner(jobId, userId);

    const bids = await Bid.find({ jobId, status: { $ne: 'withdrawn' } })
      .populate({ path: 'freelancerId', select: 'name title profileImage skills hourlyRate country city' })
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ bids });
  } catch (err) {
    next(err);
  }
};

export const getFreelancerBids = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const actor = await getActor(userId);
    if (actor.role !== 'freelancer') {
      return res.status(403).json({ error: 'Only freelancers can view their bids' });
    }

    const bids = await Bid.find({ freelancerId: userId })
      .populate({ path: 'jobId', select: 'title description budget budgetType deadline status clientId' })
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ bids });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/bids/:id/accept
 * Accepting a bid changes two documents: the bid and the job. We update both
 * inside one MongoDB transaction so the app never ends up with an accepted bid
 * while the job still appears open, or a closed job with no accepted bid.
 */
export const acceptBid = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    let acceptedBid;
    let createdContract;

    await session.withTransaction(async () => {
      const bid = await Bid.findById(req.params.id).session(session);
      if (!bid) {
        const error = new Error('Bid not found');
        error.statusCode = 404;
        throw error;
      }

      const job = await Job.findById(bid.jobId).session(session);
      if (!job) {
        const error = new Error('Job not found');
        error.statusCode = 404;
        throw error;
      }

      if (!isSameId(job.clientId, userId)) {
        const error = new Error('Only the job owner can accept this bid');
        error.statusCode = 403;
        throw error;
      }

      if (job.status !== 'open') {
        const error = new Error('This job is already closed');
        error.statusCode = 400;
        throw error;
      }

      bid.status = 'accepted';
      job.status = 'in-progress';

      await bid.save({ session });
      await Job.updateOne({ _id: job._id }, { status: 'in-progress' }, { session });
      await Bid.updateMany(
        { jobId: job._id, _id: { $ne: bid._id }, status: 'pending' },
        { status: 'rejected' },
        { session },
      );

      acceptedBid = bid;
      createdContract = await createContractFromAcceptedBid({ bid, job, session });
    });

    const populatedBid = await Bid.findById(acceptedBid._id)
      .populate({ path: 'freelancerId', select: 'name title profileImage skills hourlyRate country city' })
      .lean();

    return res.json({ bid: populatedBid, contract: createdContract });
  } catch (err) {
    next(err);
  } finally {
    await session.endSession();
  }
};

export const rejectBid = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const bid = await Bid.findById(req.params.id);
    if (!bid) return res.status(404).json({ error: 'Bid not found' });

    await ensureJobOwner(bid.jobId, userId);

    if (bid.status !== 'pending') {
      return res.status(400).json({ error: 'Only pending bids can be rejected' });
    }

    bid.status = 'rejected';
    await bid.save();

    const populatedBid = await Bid.findById(bid._id)
      .populate({ path: 'freelancerId', select: 'name title profileImage skills hourlyRate country city' })
      .lean();

    return res.json({ bid: populatedBid });
  } catch (err) {
    next(err);
  }
};

export const withdrawBid = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const bid = await Bid.findById(req.params.id);
    if (!bid) return res.status(404).json({ error: 'Bid not found' });

    if (!isSameId(bid.freelancerId, userId)) {
      return res.status(403).json({ error: 'Only the bidder can withdraw this bid' });
    }

    if (bid.status !== 'pending') {
      return res.status(400).json({ error: 'Only pending bids can be withdrawn' });
    }

    bid.status = 'withdrawn';
    await bid.save();

    return res.json({ success: true, bid });
  } catch (err) {
    next(err);
  }
};
