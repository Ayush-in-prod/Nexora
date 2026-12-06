import React, { useState } from 'react';
import { useApi } from '../context/ApiContext';
import { useAuth } from '../context/AuthContext';

const formatCurrency = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

const FundEscrow = ({ contract, onFunded }) => {
  const api = useApi();
  const { user, updateUser } = useAuth();
  const [isFunding, setIsFunding] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const amount = Number(contract?.totalAmount || 0);
  const walletBalance = Number(user?.walletBalance || 0);
  const canFund = contract?.escrowStatus === 'unfunded' && walletBalance >= amount;

  const handleFund = async () => {
    setIsFunding(true);
    setError('');
    setMessage('');

    try {
      const res = await api.fundEscrow({
        contractId: contract._id,
        notes: `Escrow funded for ${contract.jobId?.title || 'contract'}.`,
      });
      updateUser(res.data.user);
      onFunded?.(res.data.contract);
      setMessage('Escrow funded successfully.');
    } catch (err) {
      const apiError = err?.response?.data?.error;
      setError(typeof apiError === 'string' ? apiError : apiError?.message || 'Unable to fund escrow.');
    } finally {
      setIsFunding(false);
    }
  };

  if (!contract) return null;

  return (
    <section className="rounded-[24px] border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/20">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.22em] text-emerald-300">Escrow funding</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">{formatCurrency(amount)}</h2>
          <p className="mt-2 text-sm text-slate-400">Wallet balance: {formatCurrency(walletBalance)}</p>
        </div>
        <span className="rounded-full border border-slate-700 bg-slate-950/70 px-3 py-1 text-xs font-semibold capitalize text-slate-300">
          {contract.escrowStatus || 'unfunded'}
        </span>
      </div>

      {error && <p className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">{error}</p>}
      {message && <p className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">{message}</p>}

      <button
        type="button"
        onClick={handleFund}
        disabled={!canFund || isFunding}
        className="mt-5 rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
      >
        {isFunding ? 'Funding...' : 'Fund Escrow'}
      </button>
    </section>
  );
};

export default FundEscrow;
