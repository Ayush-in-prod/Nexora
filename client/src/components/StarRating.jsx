import React from 'react';

const StarRating = ({ value = 0, onChange, readOnly = false, size = 'md' }) => {
  const stars = [1, 2, 3, 4, 5];
  const buttonSize = size === 'sm' ? 'text-lg' : 'text-2xl';

  return (
    <div className="flex items-center gap-1" aria-label={`${value} out of 5 stars`}>
      {stars.map((star) => {
        const isActive = star <= Number(value || 0);
        const className = `${buttonSize} leading-none transition ${isActive ? 'text-amber-300' : 'text-slate-600'} ${readOnly ? '' : 'hover:text-amber-200'}`;

        if (readOnly) {
          return <span key={star} className={className}>★</span>;
        }

        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange?.(star)}
            className={className}
            aria-label={`Rate ${star} stars`}
          >
            ★
          </button>
        );
      })}
    </div>
  );
};

export default StarRating;
