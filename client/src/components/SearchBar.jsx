import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export const SearchBar = ({ compact = false, large = false }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentQuery = new URLSearchParams(location.search).get('q') || '';
  const [query, setQuery] = useState(currentQuery);

  useEffect(() => {
    setQuery(currentQuery);
  }, [currentQuery]);

  useEffect(() => {
    if (!query.trim() || location.pathname !== '/search') return undefined;

    // Debounce pattern: wait until typing pauses before calling the search page.
    // This reduces unnecessary API calls because each keystroke resets the timer.
    const timeout = window.setTimeout(() => {
      const params = new URLSearchParams(location.search);
      params.set('q', query.trim());
      navigate(`/search?${params.toString()}`, { replace: true });
    }, 400);

    return () => window.clearTimeout(timeout);
  }, [query, location.pathname, location.search, navigate]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams(location.pathname === '/search' ? location.search : '');
    if (query.trim()) {
      params.set('q', query.trim());
    } else {
      params.delete('q');
    }
    navigate(`/search?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSubmit} className={compact ? 'w-full max-w-xs' : 'w-full'}>
      <label className="sr-only" htmlFor="global-search">Search</label>
      <div className={`flex items-center rounded-full border border-white/10 bg-slate-900/90 shadow-inner shadow-black/20 focus-within:border-indigo-400 ${large ? 'px-5 py-4 text-base sm:text-lg' : 'px-3 py-2 text-sm'}`}>
        <span className="text-slate-500">⌕</span>
        <input
          id="global-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search jobs or freelancers"
          className="ml-2 min-w-0 flex-1 bg-transparent text-slate-100 placeholder:text-slate-500 focus:outline-none"
        />
        <button type="submit" className={`ml-2 rounded-full bg-indigo-600 font-semibold text-white transition hover:bg-indigo-500 ${large ? 'px-5 py-2 text-sm' : 'px-3 py-1 text-xs'}`}>
          Search
        </button>
      </div>
    </form>
  );
};

export default SearchBar;
