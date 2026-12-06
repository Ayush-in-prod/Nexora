import React from 'react';
import { Link } from 'react-router-dom';

const statusStyles = {
  pending: 'border-amber-400/30 bg-amber-400/10 text-amber-200',
  accepted: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200',
  rejected: 'border-rose-400/30 bg-rose-400/10 text-rose-200',
  withdrawn: 'border-slate-500/30 bg-slate-500/10 text-slate-300',
};

const getInitial = (name) => (name ? name.charAt(0).toUpperCase() : 'F');

const BidCard = ({ bid, showActions = false, onAccept, onReject, isBusy = false }) => {
  const freelancer = bid.freelancerId || {};
  const profileId = freelancer._id || freelancer.id;

  return (
    <article className="rounded-2xl border border-white/10 bg-slate-950/60 p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-3">
          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-slate-800">
            {freelancer.profileImage ? (
              <img src={freelancer.profileImage} alt={freelancer.name || 'Freelancer'} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-indigo-200">
                {getInitial(freelancer.name)}
              </div>
            )}
          </div>
          <div>
            {profileId ? (
              <Link to={`/profile/${profileId}`} className="font-semibold text-white transition hover:text-indigo-300">
                {freelancer.name || 'Freelancer'}
              </Link>
            ) : (
              <h3 className="font-semibold text-white">{freelancer.name || 'Freelancer'}</h3>
            )}
            <p className="mt-1 text-sm text-slate-400">{freelancer.title || [freelancer.city, freelancer.country].filter(Boolean).join(', ') || 'Nexora freelancer'}</p>
            {freelancer.skills?.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {freelancer.skills.slice(0, 4).map((skill) => (
                  <span key={skill} className="rounded-full bg-indigo-600/20 px-2 py-1 text-xs text-indigo-200">
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          <span className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${statusStyles[bid.status] || statusStyles.pending}`}>
            {bid.status}
          </span>
          <div className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-right">
            <div className="text-sm font-semibold text-white">₹{bid.proposedRate}</div>
            <div className="text-xs text-slate-400">{bid.estimatedDays} days</div>
          </div>
        </div>
      </div>

      <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-300">{bid.coverLetter}</p>

      {showActions && bid.status === 'pending' && (
        <div className="mt-5 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={() => onReject?.(bid)}
            disabled={isBusy}
            className="rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            Reject
          </button>
          <button
            type="button"
            onClick={() => onAccept?.(bid)}
            disabled={isBusy}
            className="rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Accept
          </button>
        </div>
      )}
    </article>
  );
};

export default BidCard;
