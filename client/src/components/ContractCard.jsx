import React from 'react';
import { Link } from 'react-router-dom';

const statusStyles = {
  active: 'border-indigo-400/40 bg-indigo-400/10 text-indigo-200',
  completed: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
  disputed: 'border-rose-400/40 bg-rose-400/10 text-rose-200',
  cancelled: 'border-slate-500/40 bg-slate-500/10 text-slate-300',
};

const ContractCard = ({ contract }) => {
  const job = contract.jobId || {};
  const completed = contract.milestones?.filter((milestone) => milestone.status === 'completed').length || 0;
  const total = contract.milestones?.length || 0;
  const unreadCount = Number(contract.unreadMessageCount || 0);

  return (
    <article className="rounded-2xl border border-white/10 bg-slate-950/60 p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link to={`/contracts/${contract._id}`} className="text-lg font-semibold text-white transition hover:text-indigo-300">
            {job.title || 'Contract'}
          </Link>
          <p className="mt-2 line-clamp-2 text-sm text-slate-400">{job.description || contract.terms}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-300">
            <span className="rounded-full bg-slate-800 px-2 py-1">₹{contract.totalAmount}</span>
            <span className="rounded-full bg-slate-800 px-2 py-1">{completed}/{total} milestones</span>
            {unreadCount > 0 && (
              <span className="rounded-full bg-rose-500 px-2 py-1 font-semibold text-white">
                {unreadCount} unread
              </span>
            )}
          </div>
        </div>
        <span className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold capitalize ${statusStyles[contract.status] || statusStyles.active}`}>
          {contract.status}
        </span>
      </div>
    </article>
  );
};

export default ContractCard;
