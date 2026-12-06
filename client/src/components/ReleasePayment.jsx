import React, { useState } from 'react';
import { useApi } from '../context/ApiContext';
import { useAuth } from '../context/AuthContext';

const formatCurrency = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

const ReleasePayment = ({ contract, onReleased }) => {
  const api = useApi();
  const { updateUser } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReleasing, setIsReleasing] = useState(false);
  const [error, setError] = useState('');

  const allMilestonesCompleted = Boolean(
    contract?.milestones?.length && contract.milestones.every((milestone) => milestone.status === 'completed'),
  );
  const canRelease = contract?.escrowStatus === 'funded' && allMilestonesCompleted;

  const handleRelease = async () => {
    setIsReleasing(true);
    setError('');

    try {
      const res = await api.releasePayment(contract._id, {
        notes: `Payment released for ${contract.jobId?.title || 'contract'}.`,
      });
      updateUser(res.data.user);
      onReleased?.(res.data.contract);
      setIsModalOpen(false);
    } catch (err) {
      const apiError = err?.response?.data?.error;
      setError(typeof apiError === 'string' ? apiError : apiError?.message || 'Unable to release payment.');
    } finally {
      setIsReleasing(false);
    }
  };

  if (!contract) return null;

  return (
    <section className="rounded-[24px] border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/20">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.22em] text-indigo-300">Release payment</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">{formatCurrency(contract.totalAmount)}</h2>
          <p className="mt-2 text-sm text-slate-400">
            {allMilestonesCompleted
              ? 'Both milestones are complete. You can release the funds to the freelancer.'
              : 'Complete both milestones to enable fund release.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          disabled={!canRelease}
          className="rounded-full bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
        >
          Release Funds
        </button>
      </div>

      {error && <p className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">{error}</p>}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl shadow-black/40">
            <h3 className="text-xl font-semibold text-white">Confirm release</h3>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              This will move {formatCurrency(contract.totalAmount)} from simulated escrow to the freelancer wallet and mark the contract as completed.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRelease}
                disabled={isReleasing}
                className="rounded-full bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
              >
                {isReleasing ? 'Releasing...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default ReleasePayment;
