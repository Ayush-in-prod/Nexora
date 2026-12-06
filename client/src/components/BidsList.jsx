import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApi } from '../context/ApiContext';
import BidCard from './BidCard';

const getErrorMessage = (err) => {
  const error = err?.response?.data?.error;
  if (typeof error === 'string') return error;
  return error?.message || err.message || 'Unable to load bids';
};

const BidsList = ({ jobId, onCountChange, onBidAccepted }) => {
  const api = useApi();
  const navigate = useNavigate();
  const [bids, setBids] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadBids = async () => {
      setIsLoading(true);
      setError('');
      try {
        const res = await api.getJobBids(jobId);
        const nextBids = res.data.bids || [];
        setBids(nextBids);
        onCountChange?.(nextBids.length);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    };

    if (jobId) loadBids();
  }, [api, jobId, onCountChange]);

  const updateBidStatus = (bidId, status) => {
    setBids((current) => current.map((bid) => (bid._id === bidId ? { ...bid, status } : bid)));
  };

  const handleAccept = async (bid) => {
    const previous = bids;
    setBusyId(bid._id);
    setError('');
    setBids((current) =>
      current.map((item) => {
        if (item._id === bid._id) return { ...item, status: 'accepted' };
        if (item.status === 'pending') return { ...item, status: 'rejected' };
        return item;
      }),
    );

    try {
      const res = await api.acceptBid(bid._id);
      onBidAccepted?.(res.data.bid, res.data.contract);
      if (res.data.contract?._id) {
        navigate(`/contracts/${res.data.contract._id}`);
      }
    } catch (err) {
      setBids(previous);
      setError(getErrorMessage(err));
    } finally {
      setBusyId('');
    }
  };

  const handleReject = async (bid) => {
    const previous = bids;
    setBusyId(bid._id);
    setError('');
    updateBidStatus(bid._id, 'rejected');

    try {
      await api.rejectBid(bid._id);
    } catch (err) {
      setBids(previous);
      setError(getErrorMessage(err));
    } finally {
      setBusyId('');
    }
  };

  if (isLoading) {
    return <p className="text-sm text-slate-400">Loading proposals...</p>;
  }

  return (
    <section className="mt-8 rounded-[28px] border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/30">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-white">Proposals</h2>
          <p className="text-sm text-slate-400">{bids.length} freelancer proposal{bids.length === 1 ? '' : 's'} for this job.</p>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {bids.length > 0 ? (
        <div className="space-y-4">
          {bids.map((bid) => (
            <BidCard
              key={bid._id}
              bid={bid}
              showActions
              onAccept={handleAccept}
              onReject={handleReject}
              isBusy={busyId === bid._id}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 text-sm text-slate-400">
          No proposals yet.
        </div>
      )}
    </section>
  );
};

export default BidsList;
