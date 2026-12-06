import React, { useState } from 'react';
import PageShell from '../components/PageShell';
import TransactionHistory from '../components/TransactionHistory';
import WalletWidget from '../components/WalletWidget';
import { useApi } from '../context/ApiContext';
import { useAuth } from '../context/AuthContext';

const formatCurrency = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

const AddMoneyPanel = ({ onTopUp }) => {
  const api = useApi();
  const { user, updateUser } = useAuth();
  const [amount, setAmount] = useState('5000');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user?.role !== 'client') return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setError('');
    setIsSubmitting(true);

    try {
      const res = await api.addWalletMoney({ amount: Number(amount) });
      if (res.data.user) updateUser(res.data.user);
      onTopUp?.();
      setMessage(`${formatCurrency(amount)} added to your wallet.`);
    } catch (err) {
      setError(err?.response?.data?.error || 'Unable to add money right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mb-6 rounded-[28px] border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/30">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.28em] text-emerald-300">Client wallet</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Add Money</h2>
          <p className="mt-1 text-sm text-slate-400">Current balance: {formatCurrency(user.walletBalance)}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="number"
          min="100"
          max="100000"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-emerald-400 sm:max-w-xs"
          placeholder="Enter amount"
        />
        <div className="flex flex-wrap gap-2">
          {[1000, 5000, 10000].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setAmount(String(value))}
              className="rounded-full border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:border-emerald-400 hover:text-white"
            >
              {formatCurrency(value)}
            </button>
          ))}
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-full bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Adding...' : 'Add Money'}
        </button>
      </form>

      {message && <p className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{message}</p>}
      {error && <p className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</p>}
    </section>
  );
};

const PaymentsPage = () => {
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0);

  return (
    <PageShell>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-emerald-300">Wallet</p>
            <h1 className="mt-2 text-3xl font-semibold text-white">Escrow Payments</h1>
          </div>
          <WalletWidget />
        </div>
        <AddMoneyPanel onTopUp={() => setHistoryRefreshKey((key) => key + 1)} />
        <TransactionHistory refreshKey={historyRefreshKey} />
      </main>
    </PageShell>
  );
};

export default PaymentsPage;
