import React from 'react';

const statusStyles = {
  pending: 'border-slate-600 bg-slate-800 text-slate-300',
  'in-progress': 'border-indigo-400/40 bg-indigo-400/10 text-indigo-200',
  completed: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
  disputed: 'border-rose-400/40 bg-rose-400/10 text-rose-200',
};

const statusOptions = ['pending', 'in-progress', 'completed', 'disputed'];

const MilestoneTracker = ({ milestones = [], onStatusChange, busyMilestoneId = '' }) => {
  const completedCount = milestones.filter((milestone) => milestone.status === 'completed').length;
  const progress = milestones.length ? Math.round((completedCount / milestones.length) * 100) : 0;

  return (
    <section className="rounded-[28px] border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/30">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-white">Milestone Timeline</h2>
          <p className="text-sm text-slate-400">{completedCount} of {milestones.length} milestones completed.</p>
        </div>
        <div className="text-sm font-semibold text-indigo-200">{progress}%</div>
      </div>

      <div className="h-3 overflow-hidden rounded-full bg-slate-800">
        <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all" style={{ width: `${progress}%` }} />
      </div>

      <div className="mt-6 space-y-4">
        {milestones.map((milestone, index) => (
          <article key={milestone._id || milestone.title} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-sm font-semibold text-slate-300">
                    {index + 1}
                  </span>
                  <h3 className="text-lg font-semibold text-white">{milestone.title}</h3>
                  <span className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${statusStyles[milestone.status] || statusStyles.pending}`}>
                    {milestone.status}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-400">{milestone.description}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-300">
                  <span className="rounded-full bg-slate-800 px-2 py-1">₹{milestone.amount}</span>
                  <span className="rounded-full bg-slate-800 px-2 py-1">
                    Due {milestone.dueDate ? new Date(milestone.dueDate).toLocaleDateString() : 'not set'}
                  </span>
                </div>
              </div>

              {onStatusChange && (
                <select
                  value={milestone.status}
                  disabled={busyMilestoneId === milestone._id}
                  onChange={(event) => onStatusChange(milestone, event.target.value)}
                  className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default MilestoneTracker;
