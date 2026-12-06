import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../context/ApiContext';

const statusStyles = {
  pending: 'border-amber-400/30 bg-amber-400/10 text-amber-200',
  accepted: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200',
  rejected: 'border-rose-400/30 bg-rose-400/10 text-rose-200',
  withdrawn: 'border-slate-500/30 bg-slate-500/10 text-slate-300',
};

const getErrorMessage = (err) => {
  const error = err?.response?.data?.error;
  if (typeof error === 'string') return error;
  return error?.message || err.message || 'Unable to load your bids';
};

const MyBids = () => {
  const api = useApi();
  const [bids, setBids] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadBids = async () => {
      setIsLoading(true);
      setError('');
      try {
        const res = await api.getMyBids();
        setBids(res.data.bids || []);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    };

    loadBids();
  }, [api]);

  const handleWithdraw = async (bid) => {
    const previous = bids;
    setBusyId(bid._id);
    setError('');
    setBids((current) => current.map((item) => (item._id === bid._id ? { ...item, status: 'withdrawn' } : item)));

    try {
      await api.withdrawBid(bid._id);
    } catch (err) {
      setBids(previous);
      setError(getErrorMessage(err));
    } finally {
      setBusyId('');
    }
  };

  if (isLoading) {
    return <p className="text-sm text-slate-400">Loading your proposals...</p>;
  }

  return (
    <section className="rounded-[28px] border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/30">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-white">My Proposals</h2>
          <p className="text-sm text-slate-400">Track submitted bids and withdraw pending proposals.</p>
        </div>
        <Link to="/jobs" className="rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white">
          Browse Jobs
        </Link>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {bids.length > 0 ? (
        <div className="space-y-4">
          {bids.map((bid) => {
            const job = bid.jobId || {};
            return (
              <article key={bid._id} className="rounded-2xl border border-white/10 bg-slate-950/60 p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    {job._id ? (
                      <Link to={`/jobs/${job._id}`} className="text-lg font-semibold text-white transition hover:text-indigo-300">
                        {job.title}
                      </Link>
                    ) : (
                      <h3 className="text-lg font-semibold text-white">Job unavailable</h3>
                    )}
                    <p className="mt-2 line-clamp-2 text-sm text-slate-400">{job.description || 'This job is no longer available.'}</p>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-300">
                      <span className="rounded-full bg-slate-800 px-2 py-1">₹{bid.proposedRate}</span>
                      <span className="rounded-full bg-slate-800 px-2 py-1">{bid.estimatedDays} days</span>
                      {job.status && <span className="rounded-full bg-slate-800 px-2 py-1">Job: {job.status}</span>}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
                    <span className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${statusStyles[bid.status] || statusStyles.pending}`}>
                      {bid.status}
                    </span>
                    {bid.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => handleWithdraw(bid)}
                        disabled={busyId === bid._id}
                        className="rounded-full border border-slate-700 px-3 py-1.5 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Withdraw
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 text-sm text-slate-400">
          You have not submitted any proposals yet.
        </div>
      )}
    </section>
  );
};

export default MyBids;
