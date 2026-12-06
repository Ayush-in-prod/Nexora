import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageShell from '../components/PageShell';
import SearchBar from '../components/SearchBar';
import JobCard from '../components/JobCard';
import { useApi } from '../context/ApiContext';

const showcaseJobs = [
  {
    _id: 'showcase-1',
    title: 'Build a React dashboard for analytics',
    description: 'Create a clean dashboard with charts, filters, and client-ready reporting screens.',
    requiredSkills: ['React', 'Tailwind', 'Charts'],
    budget: { min: 25000, max: 45000 },
    budgetType: 'fixed',
    bidCount: 14,
    deadline: null,
  },
  {
    _id: 'showcase-2',
    title: 'MongoDB API optimization',
    description: 'Improve search, indexes, and response times for a marketplace backend.',
    requiredSkills: ['Node.js', 'MongoDB', 'Express'],
    budget: { min: 18000, max: 32000 },
    budgetType: 'fixed',
    bidCount: 9,
    deadline: null,
  },
  {
    _id: 'showcase-3',
    title: 'Design mobile app screens',
    description: 'Produce polished screens for onboarding, profile, payments, and booking flows.',
    requiredSkills: ['Figma', 'UI Design', 'Mobile'],
    budget: { min: 1200, max: 2200 },
    budgetType: 'hourly',
    bidCount: 21,
    deadline: null,
  },
];

const features = [
  {
    title: 'The best talent',
    copy: 'Discover reliable professionals by exploring portfolios, ratings, skills, and client feedback before you hire.',
  },
  {
    title: 'Fast bids',
    copy: 'Post your work and get quick, no-obligation quotes from skilled freelancers ready to start.',
  },
  {
    title: 'Quality work',
    copy: 'Find specialists for apps, dashboards, brand design, APIs, automation, content, and more.',
  },
  {
    title: 'Be in control',
    copy: 'Track proposals, chat with talent, review milestones, and keep payments organized in one place.',
  },
];

const footerGroups = [
  {
    title: 'Nexora',
    links: ['Categories', 'Projects', 'Freelancers', 'Enterprise', 'AI Development', 'Local Jobs', 'Get Verified'],
  },
  {
    title: 'About',
    links: ['About us', 'How it works', 'Security', 'Stories', 'News', 'Team', 'Careers'],
  },
  {
    title: 'Terms',
    links: ['Privacy Policy', 'Terms and Conditions', 'Copyright Policy', 'Code of Conduct', 'Fees and Charges'],
  },
  {
    title: 'Partners',
    links: ['Escrow payments', 'Nexora Pro', 'Hiring partners', 'Creator network'],
  },
];

export const HomePage = () => {
  const api = useApi();
  const [jobs, setJobs] = useState(showcaseJobs);

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const res = await api.listJobs({ status: 'open', limit: 6 });
        const postedJobs = res.data.jobs || [];
        if (postedJobs.length > 0) setJobs(postedJobs);
      } catch (err) {
        console.error(err);
      }
    };

    loadJobs();
  }, [api]);

  return (
    <PageShell accent="#3658FF">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[28px] border border-white/10 bg-slate-950 shadow-2xl shadow-black/50">
        <section className="relative px-5 py-12 sm:px-8 lg:px-10 lg:py-16">
          <div className="pointer-events-none absolute inset-y-0 right-0 w-full opacity-70 lg:w-1/2" aria-hidden="true">
            <div className="absolute right-[-18%] top-8 h-72 w-72 rounded-full bg-indigo-500/30 blur-3xl" />
            <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-violet-500/20 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_38%,rgba(99,102,241,0.30),transparent_24%),radial-gradient(circle_at_92%_72%,rgba(139,92,246,0.28),transparent_25%)]" />
          </div>

          <div className="relative mx-auto max-w-4xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-indigo-300">Online freelance platform</p>
            <h1 className="mt-5 text-5xl font-black leading-[1.05] text-white sm:text-6xl lg:text-7xl">
              <span className="block text-indigo-300">Make it real</span>
              <span className="block">with Nexora</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-200">
              Explore posted jobs, find reliable freelancers, and start building with a marketplace made for fast, confident work.
            </p>

            <div className="mx-auto mt-10 max-w-3xl">
              <p className="mb-3 text-base font-semibold text-white sm:text-lg">What work do you need done?</p>
              <SearchBar large />
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/register" className="rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:scale-[1.02]">
                Start now
              </Link>
              <Link to="/search?tab=jobs" className="rounded-full border border-white/20 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10">
                Browse jobs
              </Link>
            </div>
          </div>

          <div className="relative mt-14 grid gap-8 md:grid-cols-2">
            {features.map((feature) => (
              <div key={feature.title} className="max-w-sm">
                <h2 className="text-3xl font-black text-white">{feature.title}</h2>
                <p className="mt-4 text-xl leading-8 text-slate-100">{feature.copy}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-white/10 bg-slate-900/70 px-5 py-8 sm:px-8 lg:px-10">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-indigo-300">Jobs posted</p>
              <h2 className="mt-2 text-3xl font-bold text-white">Find work that matches your skills</h2>
            </div>
            <Link to="/search?tab=jobs" className="text-sm font-semibold text-indigo-300 transition hover:text-white">
              View all jobs
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {jobs.slice(0, 6).map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        </section>

        <section className="border-t border-white/10 bg-slate-950 px-5 py-7 sm:px-8 lg:px-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">Contact support</h2>
              <p className="mt-1 text-slate-300">Need help posting a job or finding talent?</p>
            </div>
            <a href="tel:+919876543210" className="rounded-full bg-white px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-indigo-100">
              +91 9876543210
            </a>
          </div>
        </section>

        <footer className="border-t border-white/10 bg-slate-950 px-5 py-10 sm:px-8 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_3fr]">
            <div>
              <Link to="/" className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 text-lg font-bold text-white shadow-lg shadow-indigo-500/30">N</div>
                <div>
                  <div className="text-xl font-bold text-white">Nexora</div>
                  <div className="text-sm text-slate-400">Online freelance platform</div>
                </div>
              </Link>

              <div className="mt-7 space-y-4 text-slate-200">
                <p>India / English</p>
                <Link to="/search?tab=jobs" className="block transition hover:text-indigo-300">Help & Support</Link>
                <p>Accessibility</p>
              </div>
            </div>

            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {footerGroups.map((group) => (
                <div key={group.title}>
                  <h3 className="text-lg font-bold text-white">{group.title}</h3>
                  <div className="mt-4 space-y-3">
                    {group.links.map((item) => (
                      <Link key={item} to="/search" className="block text-slate-300 transition hover:text-indigo-300">
                        {item}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <p>Built for clients, freelancers, and growing teams.</p>
            <div className="flex gap-4">
              <span>LinkedIn</span>
              <span>X</span>
              <span>YouTube</span>
              <span>Instagram</span>
            </div>
          </div>
        </footer>
      </div>
    </PageShell>
  );
};
