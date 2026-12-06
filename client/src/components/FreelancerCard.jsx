import React from 'react';
import { Link } from 'react-router-dom';

const apiBaseUrl = (import.meta.env.VITE_API_URL || 'https://nexora-cnnn.onrender.com/api').replace(/\/api\/?$/, '');

const getAvatarUrl = (freelancer) => {
  const image = freelancer.profileImage || freelancer.profilePicture;
  if (!image) return null;
  return image.startsWith('http') ? image : `${apiBaseUrl}${image}`;
};

export const FreelancerCard = ({ freelancer }) => {
  const avatarUrl = getAvatarUrl(freelancer);
  const profileId = freelancer._id || freelancer.id;

  return (
    <article className="rounded-2xl border border-white/10 bg-slate-900/70 p-4 transition hover:border-indigo-400/50 hover:shadow-lg hover:shadow-indigo-950/20">
      <div className="flex items-start gap-4">
        {avatarUrl ? (
          <img src={avatarUrl} alt={freelancer.name} className="h-14 w-14 rounded-full object-cover" />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-lg font-bold text-white">
            {(freelancer.name || 'F').charAt(0).toUpperCase()}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <Link to={`/profile/${profileId}`} className="text-lg font-semibold text-white transition hover:text-indigo-300">
            {freelancer.name}
          </Link>
          <p className="mt-1 truncate text-sm text-slate-400">{freelancer.title || 'Freelancer'}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {(freelancer.skills || []).slice(0, 4).map((skill) => (
              <span key={skill} className="rounded-full bg-indigo-600/20 px-2 py-1 text-xs text-indigo-200">
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-sm font-semibold text-white">₹{freelancer.hourlyRate || 0}/hr</p>
          <p className="mt-1 text-xs text-slate-400">
            ★ {(freelancer.averageRating || 0).toFixed(1)} ({freelancer.reviewCount || 0})
          </p>
        </div>
      </div>
    </article>
  );
};

export default FreelancerCard;
