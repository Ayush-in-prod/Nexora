import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageShell from '../components/PageShell';
import MilestoneTracker from '../components/MilestoneTracker';
import FundEscrow from '../components/FundEscrow';
import ReleasePayment from '../components/ReleasePayment';
import ChatWindow from '../components/ChatWindow';
import ReviewForm from '../components/ReviewForm';
import RaiseDispute from '../components/RaiseDispute';
import DisputeStatus from '../components/DisputeStatus';
import { useApi } from '../context/ApiContext';
import { useAuth } from '../context/AuthContext';

const getErrorMessage = (err) => {
  const error = err?.response?.data?.error;
  if (typeof error === 'string') return error;
  return error?.message || err.message || 'Unable to load contract';
};

const ContractPage = () => {
  const { id } = useParams();
  const api = useApi();
  const { user } = useAuth();
  const [contract, setContract] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [busyMilestoneId, setBusyMilestoneId] = useState('');
  const [error, setError] = useState('');
  const [disputeRefreshKey, setDisputeRefreshKey] = useState(0);

  useEffect(() => {
    const loadContract = async () => {
      setIsLoading(true);
      setError('');
      try {
        const res = await api.getContract(id);
        setContract(res.data.contract);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    };

    loadContract();
  }, [api, id]);

  const handleStatusChange = async (milestone, status) => {
    setBusyMilestoneId(milestone._id);
    setError('');
    try {
      const res = await api.updateMilestoneStatus(contract._id, milestone._id, status);
      setContract(res.data.contract);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyMilestoneId('');
    }
  };

  const currentUserId = user?.id || user?._id;
  const isClient = contract?.clientId?._id === currentUserId || contract?.clientId === currentUserId;

  if (isLoading) {
    return (
      <PageShell>
        <main className="mx-auto max-w-5xl px-4 py-8 text-slate-400 sm:px-6 lg:px-8">Loading contract...</main>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        {contract ? (
          <div className="space-y-8">
            <section className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-black/30">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.28em] text-indigo-300">Contract</p>
                  <h1 className="mt-2 text-3xl font-semibold text-white">{contract.jobId?.title || 'Project Contract'}</h1>
                  <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-400">{contract.terms}</p>
                </div>
                <span className="rounded-full border border-indigo-400/40 bg-indigo-400/10 px-3 py-1 text-xs font-semibold capitalize text-indigo-200">
                  {contract.status}
                </span>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Total</p>
                  <p className="mt-2 text-xl font-semibold text-white">₹{contract.totalAmount}</p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Client</p>
                  <p className="mt-2 text-xl font-semibold text-white">{contract.clientId?.name || 'Client'}</p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Freelancer</p>
                  <p className="mt-2 text-xl font-semibold text-white">{contract.freelancerId?.name || 'Freelancer'}</p>
                </div>
              </div>
            </section>

            <MilestoneTracker
              milestones={contract.milestones || []}
              onStatusChange={handleStatusChange}
              busyMilestoneId={busyMilestoneId}
            />

            {isClient && (
              <div className="grid gap-5 lg:grid-cols-2">
                <FundEscrow contract={contract} onFunded={setContract} />
                <ReleasePayment contract={contract} onReleased={setContract} />
              </div>
            )}

            <DisputeStatus contractId={contract._id} refreshKey={disputeRefreshKey} />

            <div className="grid gap-5 lg:grid-cols-2">
              <RaiseDispute
                contract={contract}
                onDisputeRaised={({ contract: updatedContract }) => {
                  setContract((current) => ({
                    ...current,
                    status: updatedContract?.status || 'disputed',
                    escrowStatus: updatedContract?.escrowStatus || 'disputed',
                  }));
                  setDisputeRefreshKey((value) => value + 1);
                }}
              />
              <ReviewForm contract={contract} />
            </div>

            <ChatWindow contractId={contract._id} />

            <Link to="/dashboard" className="inline-flex rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white">
              Back to Dashboard
            </Link>
          </div>
        ) : (
          <div className="rounded-[28px] border border-white/10 bg-slate-900/70 p-6 text-slate-400">
            Contract not found.
          </div>
        )}
      </main>
    </PageShell>
  );
};

export default ContractPage;
