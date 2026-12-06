import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../context/ApiContext';
import JobCard from './JobCard';

export const RecommendedJobs = () => {
  const api = useApi();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadRecommendedJobs = async () => {
      setLoading(true);
      try {
        const res = await api.getRecommendedJobs({ limit: 10 });
        setJobs(res.data.jobs || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadRecommendedJobs();
  }, [api]);

  return (
    <section className="rounded-[28px] border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/30 backdrop-blur-xl">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-white">Recommended Jobs</h2>
          <p className="mt-1 text-sm text-slate-400">Matched from your profile skills.</p>
        </div>
        <Link to="/search?tab=jobs&sort=newest" className="rounded-full border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white">
          Explore
        </Link>
      </div>

      {loading ? (
        <p className="text-slate-400">Loading recommendations...</p>
      ) : jobs.length > 0 ? (
        <div className="-mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-2">
          {jobs.map((job) => (
            <div key={job._id} className="w-[300px] shrink-0 snap-start">
              <JobCard job={job} />
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
          <p className="text-slate-400">Add skills to your profile to unlock personalized recommendations.</p>
        </div>
      )}
    </section>
  );
};

export default RecommendedJobs;
