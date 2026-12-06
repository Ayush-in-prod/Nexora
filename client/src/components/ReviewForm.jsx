import React, { useState } from 'react';
import { useApi } from '../context/ApiContext';
import StarRating from './StarRating';

const tagOptions = [
  { value: 'on-time', label: 'On time' },
  { value: 'professional', label: 'Professional' },
  { value: 'quality', label: 'Quality' },
];

const ReviewForm = ({ contract, onSubmitted }) => {
  const api = useApi();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [tags, setTags] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const toggleTag = (tag) => {
    setTags((current) => (
      current.includes(tag)
        ? current.filter((item) => item !== tag)
        : [...current, tag]
    ));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');
    setMessage('');

    try {
      const res = await api.submitReview({
        contractId: contract._id,
        rating,
        comment,
        tags,
      });
      setMessage('Review submitted.');
      onSubmitted?.(res.data.review);
    } catch (err) {
      const apiError = err?.response?.data?.error;
      setError(typeof apiError === 'string' ? apiError : apiError?.message || 'Unable to submit review.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!contract || contract.status !== 'completed') return null;

  return (
    <form onSubmit={handleSubmit} className="rounded-[24px] border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/20">
      <p className="text-sm uppercase tracking-[0.22em] text-amber-300">Review</p>
      <h2 className="mt-2 text-2xl font-semibold text-white">Rate this contract</h2>

      <div className="mt-4">
        <StarRating value={rating} onChange={setRating} />
      </div>

      <textarea
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        rows={4}
        placeholder="Share your experience..."
        className="mt-4 w-full rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-amber-300"
      />

      <div className="mt-4 flex flex-wrap gap-2">
        {tagOptions.map((tag) => (
          <label key={tag.value} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-700 px-3 py-2 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={tags.includes(tag.value)}
              onChange={() => toggleTag(tag.value)}
              className="accent-amber-300"
            />
            {tag.label}
          </label>
        ))}
      </div>

      {error && <p className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">{error}</p>}
      {message && <p className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">{message}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-5 rounded-full bg-amber-300 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
      >
        {isSubmitting ? 'Submitting...' : 'Submit Review'}
      </button>
    </form>
  );
};

export default ReviewForm;
