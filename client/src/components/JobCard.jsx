import React from 'react';
import { Link } from 'react-router-dom';

export const JobCard = ({job, canEdit = false}) => {
  const jobLink = String(job._id || '').startsWith('showcase-') ? '/search?tab=jobs' : `/jobs/${job._id}`;

  return (
    <article className="rounded-2xl border border-white/10 bg-slate-900/70 p-4 transition hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <Link to={jobLink} className="text-lg font-semibold text-white transition hover:text-indigo-300">{job.title}</Link>
          <p className="mt-1 text-sm text-slate-400 line-clamp-2">{job.description}</p>
        </div>
        <div className="text-right">
          <div className="text-sm text-slate-300">{job.budgetType === 'hourly' ? `₹${job.budget?.min}/hr` : `₹${job.budget?.min} - ₹${job.budget?.max}`}</div>
          <div className="mt-2 text-xs text-slate-400">{job.deadline ? new Date(job.deadline).toLocaleDateString() : 'No deadline'}</div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {(job.requiredSkills||[]).slice(0,6).map((s,i)=> <span key={i} className="rounded-full bg-indigo-600/20 px-2 py-1 text-xs text-indigo-200">{s}</span>)}
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to={jobLink} className="text-sm font-medium text-indigo-300 transition hover:text-indigo-200">
            View Details
          </Link>
          <span className="text-xs text-slate-500">
            {job.bidCount || 0} bid{job.bidCount === 1 ? '' : 's'}
          </span>
          {job.matchScore !== undefined && (
            <span className="rounded-full bg-emerald-500/15 px-2 py-1 text-xs font-semibold text-emerald-200">
              {job.matchScore}% match
            </span>
          )}
        </div>
        {canEdit && (
          <Link to={`/jobs/${job._id}/edit`} className="rounded-full bg-slate-800 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-indigo-600">
            Edit
          </Link>
        )}
      </div>
    </article>
  );
};

export default JobCard;
