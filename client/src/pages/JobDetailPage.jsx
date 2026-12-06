import React, { useEffect, useState } from 'react';
import PageShell from '../components/PageShell';
import { useApi } from '../context/ApiContext';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SubmitBid from '../components/SubmitBid';
import BidsList from '../components/BidsList';

export const JobDetailPage = () => {
  const { id } = useParams();
  const api = useApi();
  const { user, isAuthenticated } = useAuth();
  const [job,setJob] = useState(null);
  const [isBidModalOpen, setIsBidModalOpen] = useState(false);
  const [bidCount, setBidCount] = useState(null);
  const [hasSubmittedBid, setHasSubmittedBid] = useState(false);
  const userId = user?.id || user?._id;

  useEffect(()=>{
    const load = async () => {
      try {
        const res = await api.getJob(id);
        setJob(res.data.job);
        setBidCount(res.data.job?.bidCount ?? 0);
      } catch (err) { console.error(err); }
    };
    load();
  }, [id]);

  if (!job) return <PageShell><main className="mx-auto max-w-4xl px-4 py-8">Loading...</main></PageShell>;

  const clientId = job.clientId?._id || job.clientId;
  const isOwner = userId && String(clientId) === String(userId);
  const canBid = isAuthenticated() && user?.role === 'freelancer' && job.status === 'open' && !isOwner && !hasSubmittedBid;

  const handleOptimisticBid = () => {
    setBidCount((count) => (typeof count === 'number' ? count + 1 : 1));
    setHasSubmittedBid(true);
  };

  const handleRollbackBid = () => {
    setBidCount((count) => (typeof count === 'number' ? Math.max(0, count - 1) : count));
    setHasSubmittedBid(false);
  };

  return (
    <PageShell>
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6">
          <div className="flex flex-col items-start gap-6 md:flex-row">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-semibold text-white">{job.title}</h1>
                <span className="rounded-full border border-slate-700 bg-slate-950/70 px-3 py-1 text-xs font-semibold capitalize text-slate-300">
                  {job.status}
                </span>
              </div>
              <p className="mt-2 text-slate-400">{job.description}</p>

              <div className="mt-4">
                <h4 className="text-sm font-semibold text-white">Skills</h4>
                <div className="mt-2 flex flex-wrap gap-2">{(job.requiredSkills||[]).map((s,i)=><span key={i} className="rounded-full bg-indigo-600/20 px-2 py-1 text-xs text-indigo-200">{s}</span>)}</div>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div>
                  <h4 className="text-sm text-slate-400">Budget</h4>
                  <div className="text-lg text-white mt-1">{job.budgetType === 'hourly' ? `₹${job.budget?.min}/hr` : `₹${job.budget?.min} - ₹${job.budget?.max}`}</div>
                </div>
                <div>
                  <h4 className="text-sm text-slate-400">Deadline</h4>
                  <div className="text-lg text-white mt-1">{job.deadline ? new Date(job.deadline).toLocaleDateString() : 'No deadline'}</div>
                </div>
              </div>
            </div>

            <aside className="w-full md:w-64">
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-center">
                <div className="mx-auto mb-3 h-16 w-16 overflow-hidden rounded-full bg-slate-800">
                  {job.clientId?.profileImage ? <img src={job.clientId.profileImage} alt="client" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-sm text-slate-400">No image</div>}
                </div>
                <div className="text-sm font-semibold text-white">{job.clientId?.name}</div>
                <div className="text-xs text-slate-400">{job.clientId?.companyName || ''}</div>
                <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm text-slate-300">
                  {typeof bidCount === 'number' ? bidCount : 'View'} proposal{bidCount === 1 ? '' : 's'}
                </div>
                {user?.role === 'freelancer' && (
                  <button
                    type="button"
                    onClick={() => setIsBidModalOpen(true)}
                    disabled={!canBid}
                    className="mt-4 w-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 px-3 py-2 font-semibold text-white transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {hasSubmittedBid ? 'Bid Submitted' : job.status === 'open' ? 'Place a Bid' : 'Job Closed'}
                  </button>
                )}
              </div>
            </aside>
          </div>
        </div>

        {isOwner && (
          <BidsList
            jobId={job._id}
            onCountChange={setBidCount}
            onBidAccepted={() => setJob((current) => ({ ...current, status: 'in-progress' }))}
          />
        )}
      </main>

      <SubmitBid
        jobId={job._id}
        isOpen={isBidModalOpen}
        onClose={() => setIsBidModalOpen(false)}
        onOptimisticBid={handleOptimisticBid}
        onRollbackBid={handleRollbackBid}
        onBidSubmitted={() => setHasSubmittedBid(true)}
      />
    </PageShell>
  );
};

export default JobDetailPage;
