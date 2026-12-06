import React, { useEffect, useState } from 'react';
import { useApi } from '../context/ApiContext';

const formatCurrency = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

const statusStyles = {
  pending: 'border-amber-400/40 bg-amber-400/10 text-amber-200',
  completed: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
  failed: 'border-rose-400/40 bg-rose-400/10 text-rose-200',
  reversed: 'border-slate-400/40 bg-slate-400/10 text-slate-200',
};

const typeLabels = {
  escrow_fund: 'Escrow fund',
  release: 'Release',
  refund: 'Refund',
  dispute_hold: 'Dispute hold',
  wallet_top_up: 'Wallet top-up',
};

const TransactionHistory = ({ refreshKey = 0 }) => {
  const api = useApi();
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadTransactions = async () => {
      setIsLoading(true);
      setError('');

      try {
        const res = await api.getPaymentHistory();
        setTransactions(res.data.transactions || []);
      } catch (err) {
        const apiError = err?.response?.data?.error;
        setError(typeof apiError === 'string' ? apiError : apiError?.message || 'Unable to load transactions.');
      } finally {
        setIsLoading(false);
      }
    };

    loadTransactions();
  }, [api, refreshKey]);

  return (
    <section className="rounded-[28px] border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/30">
      <div className="mb-5">
        <p className="text-sm uppercase tracking-[0.28em] text-indigo-300">Payments</p>
        <h1 className="mt-2 text-3xl font-semibold text-white">Transaction History</h1>
      </div>

      {isLoading ? (
        <p className="text-slate-400">Loading transactions...</p>
      ) : error ? (
        <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</p>
      ) : transactions.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 text-slate-400">
          No payment activity yet.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-800 text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.16em] text-slate-500">
              <tr>
                <th className="py-3 pr-4">Date</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">From</th>
                <th className="px-4 py-3">To</th>
                <th className="px-4 py-3">Status</th>
                <th className="py-3 pl-4">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {transactions.map((transaction) => (
                <tr key={transaction._id}>
                  <td className="whitespace-nowrap py-4 pr-4 text-slate-400">
                    {new Date(transaction.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-4 font-medium text-white">{typeLabels[transaction.type] || transaction.type}</td>
                  <td className="whitespace-nowrap px-4 py-4">{formatCurrency(transaction.amount)}</td>
                  <td className="whitespace-nowrap px-4 py-4">{transaction.fromUserId?.name || 'User'}</td>
                  <td className="whitespace-nowrap px-4 py-4">{transaction.toUserId?.name || 'User'}</td>
                  <td className="px-4 py-4">
                    <span className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${statusStyles[transaction.status] || statusStyles.pending}`}>
                      {transaction.status}
                    </span>
                  </td>
                  <td className="min-w-[220px] py-4 pl-4 text-slate-400">{transaction.notes || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default TransactionHistory;
