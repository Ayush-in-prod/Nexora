import Job from '../models/Job.js';

const normalizeSkill = (skill) => String(skill || '').trim().toLowerCase();

export const normalizeSkills = (skills = []) => {
  if (!Array.isArray(skills)) return [];
  return [...new Set(skills.map(normalizeSkill).filter(Boolean))];
};

/**
 * Finds open jobs whose requiredSkills overlap with a freelancer's skills.
 *
 * MongoDB $in operator:
 * - { requiredSkills: { $in: freelancerSkills } } means "return jobs where the
 *   requiredSkills array contains at least one value from freelancerSkills".
 *
 * Set intersection logic:
 * - Convert the freelancer skills to a Set for fast lookup.
 * - Count how many required job skills are present in that Set.
 * - Score = (skillOverlapCount / totalRequired) * 100.
 */
export const findMatchingJobs = async (freelancerSkills = [], options = {}) => {
  const skills = normalizeSkills(freelancerSkills);
  const limit = Number(options.limit) || 12;

  if (skills.length === 0) return [];

  const jobs = await Job.find({
    status: 'open',
    requiredSkills: { $in: skills },
  })
    .populate({ path: 'clientId', select: 'name companyName averageRating profileImage' })
    .sort({ createdAt: -1 })
    .limit(limit * 3)
    .lean();

  const skillSet = new Set(skills);

  return jobs
    .map((job) => {
      const requiredSkills = normalizeSkills(job.requiredSkills);
      const skillOverlapCount = requiredSkills.filter((skill) => skillSet.has(skill)).length;
      const totalRequired = requiredSkills.length || 1;
      const matchScore = Math.round((skillOverlapCount / totalRequired) * 100);

      return {
        ...job,
        skillOverlapCount,
        matchScore,
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore || new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, limit);
};
