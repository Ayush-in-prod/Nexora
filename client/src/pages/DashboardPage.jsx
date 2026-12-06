/**
 * Dashboard Page Component
 * 
 * TECHNOLOGY: React with conditional rendering based on user role
 * WHY: Role-based dashboard provides different views for freelancers and clients
 * 
 * NEXORA ARCHITECTURE FIT:
 * - Displays user-specific content based on role (freelancer/client)
 * - Protected route accessible only to authenticated users
 * - Foundation for future project listings, messaging, escrow dashboard
 */

import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { useApi } from "../context/ApiContext";
import PageShell from '../components/PageShell';
import JobCard from "../components/JobCard";
import MyBids from "./MyBids";
import ContractCard from "../components/ContractCard";
import RecommendedJobs from "../components/RecommendedJobs";

export const DashboardPage = () => {
  const { user, isAuthenticated } = useAuth();
  const api = useApi();
  const navigate = useNavigate();
  const [postedJobs, setPostedJobs] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(false);
  const [contractsLoading, setContractsLoading] = useState(false);
  const userId = user?.id || user?._id;

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate("/login");
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    const loadPostedJobs = async () => {
      if (user?.role !== 'client' || !userId) return;

      setJobsLoading(true);
      try {
        const res = await api.listJobs({ clientId: userId, limit: 6 });
        setPostedJobs(res.data.jobs || []);
      } catch (err) {
        console.error(err);
      } finally {
        setJobsLoading(false);
      }
    };

    loadPostedJobs();
  }, [api, user?.role, userId]);

  useEffect(() => {
    const loadContracts = async () => {
      if (!userId) return;

      setContractsLoading(true);
      try {
        const res = await api.getMyContracts();
        setContracts(res.data.contracts || []);
      } catch (err) {
        console.error(err);
      } finally {
        setContractsLoading(false);
      }
    };

    loadContracts();
  }, [api, userId]);

  if (!isAuthenticated()) {
    return null;
  }

  const isDashboardContent = {
    freelancer: (
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-white">My Jobs</h2>
        <p className="text-slate-400">Browse available projects and submit proposals with confidence.</p>
        <button onClick={()=>navigate('/jobs')} className="rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2 font-semibold text-white transition hover:scale-[1.02]">
          View Jobs
        </button>
      </div>
    ),
    client: (
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-white">My Projects</h2>
        <p className="text-slate-400">Create new projects, review your posted jobs, and edit listings from each job card.</p>
        <button onClick={() => navigate('/jobs/new')} className="rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2 font-semibold text-white transition hover:scale-[1.02]">
          Post a Job
        </button>
      </div>
    ),
  };

  return (
    <PageShell>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 rounded-[28px] border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-indigo-300">Dashboard</p>
              <h2 className="mt-2 text-3xl font-semibold text-white">Welcome, {user?.name || 'there'}!</h2>
              <p className="mt-2 text-slate-400">Role: {user?.role === "freelancer" ? "Freelancer" : "Client"}</p>
            </div>
            {userId && (
              <Link to={`/profile/${userId}`} className="rounded-full border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white">
                View Profile
              </Link>
            )}
          </div>
        </div>

        <div className="rounded-[28px] border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/30 backdrop-blur-xl">
          {isDashboardContent[user?.role] || (
            <div>
              <h2 className="text-2xl font-semibold text-white">Dashboard</h2>
              <p className="mt-2 text-slate-400">Content coming soon...</p>
            </div>
          )}
        </div>

        {user?.role === 'client' && (
          <section className="mt-8 rounded-[28px] border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/30 backdrop-blur-xl">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-white">Jobs You Posted</h2>
                <p className="mt-1 text-sm text-slate-400">Edit a job directly from its card.</p>
              </div>
              <Link to="/jobs/new" className="rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20">
                Post New Job
              </Link>
            </div>

            {jobsLoading ? (
              <p className="text-slate-400">Loading posted jobs...</p>
            ) : postedJobs.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {postedJobs.map((job) => (
                  <JobCard key={job._id} job={job} canEdit />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
                <p className="text-slate-400">You have not posted any jobs yet.</p>
              </div>
            )}
          </section>
        )}

        {user?.role === 'freelancer' && (
          <>
            <div className="mt-8">
              <RecommendedJobs />
            </div>
            <div className="mt-8">
              <MyBids />
            </div>
          </>
        )}

        <section className="mt-8 rounded-[28px] border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/30 backdrop-blur-xl">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-white">Contracts</h2>
              <p className="text-sm text-slate-400">Review active agreements and milestone progress.</p>
            </div>
          </div>

          {contractsLoading ? (
            <p className="text-slate-400">Loading contracts...</p>
          ) : contracts.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {contracts.slice(0, 4).map((contract) => (
                <ContractCard key={contract._id} contract={contract} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
              <p className="text-slate-400">No contracts yet.</p>
            </div>
          )}
        </section>
      </main>
    </PageShell>
  );
};
