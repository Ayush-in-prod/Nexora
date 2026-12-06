import React, { useEffect, useState } from 'react';
import { useApi } from '../context/ApiContext';

const statusStyles = {
  open: 'border-rose-400/40 bg-rose-400/10 text-rose-200',
  under_review: 'border-amber-400/40 bg-amber-400/10 text-amber-200',
  resolved: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
};

const DisputeStatus = ({ contractId, refreshKey = 0 }) => {
  const api = useApi();
  const [dispute, setDispute] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDispute = async () => {
      if (!contractId) return;
      setIsLoading(true);
      try {
        const res = await api.getContractDispute(contractId);
        setDispute(res.data.dispute || null);
      } catch (err) {
        setDispute(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadDispute();
  }, [api, contractId, refreshKey]);

  if (isLoading || !dispute) return null;

  return (
    <section className="rounded-[24px] border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/20">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.22em] text-rose-300">Dispute status</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">{dispute.reason}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">{dispute.evidence || 'No evidence added.'}</p>
        </div>
        <span className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${statusStyles[dispute.status] || statusStyles.open}`}>
          {dispute.status?.replace('_', ' ')}
        </span>
      </div>
      {dispute.adminNote && (
        <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-300">
          <span className="font-semibold text-white">Admin note: </span>{dispute.adminNote}
        </div>
      )}
      {dispute.resolution && (
        <p className="mt-3 text-sm font-semibold capitalize text-emerald-200">
          Resolution: {dispute.resolution}
        </p>
      )}
    </section>
  );
};

export default DisputeStatus;
