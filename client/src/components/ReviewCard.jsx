import React from 'react';
import StarRating from './StarRating';

const ReviewCard = ({ review }) => {
  const reviewer = review.reviewerId || {};
  const API_BASE = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace(/\/api$/, '') : 'https://nexora-cnnn.onrender.com';
  const avatarSrc = reviewer.profileImage?.startsWith('/uploads')
    ? `${API_BASE}${reviewer.profileImage}`
    : reviewer.profileImage;

  return (
    <article className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 overflow-hidden rounded-full bg-slate-800">
          {avatarSrc ? (
            <img src={avatarSrc} alt={reviewer.name || 'Reviewer'} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-slate-400">
              {(reviewer.name || 'U').slice(0, 1)}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-white">{reviewer.name || 'Reviewer'}</p>
            <StarRating value={review.rating} readOnly size="sm" />
          </div>
          <p className="mt-2 text-sm leading-6 text-slate-300">{review.comment || 'No written comment.'}</p>
          {review.tags?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {review.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-amber-300/10 px-2 py-1 text-xs font-medium text-amber-200">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

export default ReviewCard;
