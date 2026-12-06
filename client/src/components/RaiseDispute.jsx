import React, { useState } from 'react';
import { useApi } from '../context/ApiContext';

const RaiseDispute = ({ contract, onDisputeRaised }) => {
  const api = useApi();
  const [reason, setReason] = useState('');
  const [evidence, setEvidence] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const canRaise = contract?.status === 'active' && contract?.escrowStatus === 'funded';

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canRaise) return;

    setIsSubmitting(true);
    setError('');
    setMessage('');

    try {
      const res = await api.raiseDispute({
        contractId: contract._id,
        reason,
        evidence,
      });
      setReason('');
      setEvidence('');
      setMessage('Dispute raised for admin review.');
      onDisputeRaised?.(res.data);
    } catch (err) {
      const apiError = err?.response?.data?.error;
      setError(typeof apiError === 'string' ? apiError : apiError?.message || 'Unable to raise dispute.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!contract || ['completed', 'cancelled'].includes(contract.status)) return null;

  return (
    <form onSubmit={handleSubmit} className="rounded-[24px] border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/20">
      <p className="text-sm uppercase tracking-[0.22em] text-rose-300">Dispute</p>
      <h2 className="mt-2 text-2xl font-semibold text-white">Raise a dispute</h2>
      <p className="mt-2 text-sm text-slate-400">Available only while escrow is funded and the contract is active.</p>

      <input
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        disabled={!canRaise}
        placeholder="Reason"
        className="mt-4 w-full rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-rose-300 disabled:cursor-not-allowed disabled:opacity-60"
      />
      <textarea
        value={evidence}
        onChange={(event) => setEvidence(event.target.value)}
        disabled={!canRaise}
        rows={4}
        placeholder="Evidence or context"
        className="mt-3 w-full rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-rose-300 disabled:cursor-not-allowed disabled:opacity-60"
      />

      {error && <p className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">{error}</p>}
      {message && <p className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">{message}</p>}

      <button
        type="submit"
        disabled={!canRaise || !reason.trim() || isSubmitting}
        className="mt-5 rounded-full bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
      >
        {isSubmitting ? 'Submitting...' : 'Raise Dispute'}
      </button>
    </form>
  );
};

export default RaiseDispute;
