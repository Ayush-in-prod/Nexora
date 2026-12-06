import React, { useState } from 'react';
import { useApi } from '../context/ApiContext';

const getErrorMessage = (err) => {
  const error = err?.response?.data?.error;
  if (typeof error === 'string') return error;
  return error?.message || err.message || 'Something went wrong';
};

const SubmitBid = ({ jobId, isOpen, onClose, onBidSubmitted, onOptimisticBid, onRollbackBid }) => {
  const api = useApi();
  const [form, setForm] = useState({ proposedRate: '', estimatedDays: '', coverLetter: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    onOptimisticBid?.();

    try {
      const res = await api.submitBid(jobId, {
        proposedRate: Number(form.proposedRate),
        estimatedDays: Number(form.estimatedDays),
        coverLetter: form.coverLetter.trim(),
      });
      onBidSubmitted?.(res.data.bid);
      setForm({ proposedRate: '', estimatedDays: '', coverLetter: '' });
      onClose();
    } catch (err) {
      onRollbackBid?.();
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl shadow-black/40">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-white">Submit Proposal</h2>
            <p className="mt-1 text-sm text-slate-400">Share your rate, timeline, and a focused cover letter.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-700 px-3 py-1 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-slate-300">Proposed Rate</span>
              <input
                required
                min="1"
                name="proposedRate"
                type="number"
                value={form.proposedRate}
                onChange={handleChange}
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none transition focus:border-indigo-400"
                placeholder="25000"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-300">Estimated Days</span>
              <input
                required
                min="1"
                name="estimatedDays"
                type="number"
                value={form.estimatedDays}
                onChange={handleChange}
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none transition focus:border-indigo-400"
                placeholder="7"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-sm font-medium text-slate-300">Cover Letter</span>
            <textarea
              required
              minLength={20}
              name="coverLetter"
              rows={6}
              value={form.coverLetter}
              onChange={handleChange}
              className="mt-2 w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none transition focus:border-indigo-400"
              placeholder="Explain how you would approach this project..."
            />
          </label>

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Bid'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubmitBid;
