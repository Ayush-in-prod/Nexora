import Job from '../models/Job.js';
import User from '../models/User.js';
import Bid from '../models/Bid.js';
import { normalizeSkills } from '../utils/matching.js';

const parseSkills = (value) => {
  if (Array.isArray(value)) return normalizeSkills(value);
  if (!value) return [];
  return normalizeSkills(String(value).split(','));
};

const buildJobSort = (sort) => {
  if (sort === 'budget-high-low') return { 'budget.max': -1, createdAt: -1 };
  return { createdAt: -1 };
};

/**
 * GET /api/search
 * Unified search across jobs and freelancers.
 *
 * Compound index note:
 * Queries often combine filters and sorting, for example status + category +
 * budget + newest. Compound indexes keep those fields together in index order,
 * so MongoDB can narrow the result set and return it in sort order with less
 * in-memory work than separate single-field indexes.
 */
export const unifiedSearch = async (req, res, next) => {
  try {
    const {
      q = '',
      tab = 'all',
      skills,
      minBudget,
      maxBudget,
      category,
      sort = 'newest',
      limit = 12,
    } = req.query;

    const parsedSkills = parseSkills(skills);
    const pageLimit = Math.min(Number(limit) || 12, 50);
    const shouldSearchJobs = tab === 'all' || tab === 'jobs';
    const shouldSearchFreelancers = tab === 'all' || tab === 'freelancers';
    const text = String(q).trim();

    const jobFilter = { status: 'open' };
    if (text) jobFilter.$text = { $search: text };
    if (parsedSkills.length) jobFilter.requiredSkills = { $in: parsedSkills };
    if (category) jobFilter.category = category;
    if (minBudget || maxBudget) {
      jobFilter.$and = [];
      if (minBudget) jobFilter.$and.push({ 'budget.max': { $gte: Number(minBudget) } });
      if (maxBudget) jobFilter.$and.push({ 'budget.min': { $lte: Number(maxBudget) } });
    }

    const freelancerFilter = { role: 'freelancer' };
    if (text) freelancerFilter.$text = { $search: text };
    if (parsedSkills.length) freelancerFilter.skills = { $in: parsedSkills };
    if (minBudget || maxBudget) {
      freelancerFilter.hourlyRate = {};
      if (minBudget) freelancerFilter.hourlyRate.$gte = Number(minBudget);
      if (maxBudget) freelancerFilter.hourlyRate.$lte = Number(maxBudget);
    }

    const [jobs, freelancers] = await Promise.all([
      shouldSearchJobs
        ? Job.find(jobFilter)
            .sort(buildJobSort(sort))
            .limit(sort === 'most-bids' ? 100 : pageLimit)
            .populate({ path: 'clientId', select: 'name companyName profileImage averageRating' })
            .lean()
        : [],
      shouldSearchFreelancers
        ? User.find(freelancerFilter)
            .select('-password')
            .sort({ averageRating: -1, createdAt: -1 })
            .limit(pageLimit)
            .lean()
        : [],
    ]);

    const bidCounts = jobs.length
      ? await Bid.aggregate([
          { $match: { jobId: { $in: jobs.map((job) => job._id) }, status: { $ne: 'withdrawn' } } },
          { $group: { _id: '$jobId', count: { $sum: 1 } } },
        ])
      : [];

    const bidCountByJobId = new Map(bidCounts.map((item) => [String(item._id), item.count]));
    let jobsWithBidCounts = jobs.map((job) => ({
      ...job,
      bidCount: bidCountByJobId.get(String(job._id)) || 0,
    }));

    if (sort === 'most-bids') {
      jobsWithBidCounts = jobsWithBidCounts
        .sort((a, b) => b.bidCount - a.bidCount || new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, pageLimit);
    }

    return res.json({
      jobs: jobsWithBidCounts,
      freelancers,
      filters: { q: text, skills: parsedSkills, minBudget, maxBudget, category, sort },
    });
  } catch (err) {
    next(err);
  }
};
