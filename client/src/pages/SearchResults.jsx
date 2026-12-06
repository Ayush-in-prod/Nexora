import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PageShell from '../components/PageShell';
import SearchBar from '../components/SearchBar';
import JobCard from '../components/JobCard';
import FreelancerCard from '../components/FreelancerCard';
import { useApi } from '../context/ApiContext';

const tabs = [
  { id: 'jobs', label: 'Jobs' },
  { id: 'freelancers', label: 'Freelancers' },
];

export const SearchResults = () => {
  const api = useApi();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [freelancers, setFreelancers] = useState([]);
  const [loading, setLoading] = useState(false);

  const params = useMemo(() => Object.fromEntries(searchParams.entries()), [searchParams]);
  const activeTab = params.tab === 'freelancers' ? 'freelancers' : 'jobs';

  useEffect(() => {
    const loadResults = async () => {
      setLoading(true);
      try {
        const res = await api.search({ ...params, tab: activeTab });
        setJobs(res.data.jobs || []);
        setFreelancers(res.data.freelancers || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadResults();
  }, [api, params, activeTab]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    navigate(`/search?${next.toString()}`);
  };

  return (
    <PageShell>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <SearchBar />
        </div>

        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <aside className="space-y-4 rounded-2xl border border-white/10 bg-slate-900/70 p-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Skills</label>
              <input
                value={params.skills || ''}
                onChange={(event) => updateParam('skills', event.target.value)}
                placeholder="React, MongoDB"
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Min</label>
                <input
                  type="number"
                  value={params.minBudget || ''}
                  onChange={(event) => updateParam('minBudget', event.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Max</label>
                <input
                  type="number"
                  value={params.maxBudget || ''}
                  onChange={(event) => updateParam('maxBudget', event.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Category</label>
              <input
                value={params.category || ''}
                onChange={(event) => updateParam('category', event.target.value)}
                placeholder="Development"
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Sort</label>
              <select
                value={params.sort || 'newest'}
                onChange={(event) => updateParam('sort', event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
              >
                <option value="newest">Newest</option>
                <option value="budget-high-low">Budget high-low</option>
                <option value="most-bids">Most bids</option>
              </select>
            </div>
          </aside>

          <section>
            <div className="mb-4 flex rounded-full border border-white/10 bg-slate-900/70 p-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => updateParam('tab', tab.id)}
                  className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${
                    activeTab === tab.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {loading ? (
              <p className="text-slate-400">Loading results...</p>
            ) : activeTab === 'jobs' ? (
              <div className="grid gap-4 md:grid-cols-2">
                {jobs.map((job) => <JobCard key={job._id} job={job} />)}
                {jobs.length === 0 && <p className="text-slate-400">No jobs found.</p>}
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {freelancers.map((freelancer) => <FreelancerCard key={freelancer._id} freelancer={freelancer} />)}
                {freelancers.length === 0 && <p className="text-slate-400">No freelancers found.</p>}
              </div>
            )}
          </section>
        </div>
      </main>
    </PageShell>
  );
};

export default SearchResults;
