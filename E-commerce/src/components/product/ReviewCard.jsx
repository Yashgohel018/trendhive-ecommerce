// src/components/product/ReviewCard.jsx
import { ThumbsUp, Trash2, Star } from 'lucide-react';
import { useShop } from '../../context/ShopContext';

// Lightweight relative-time formatter (no date-fns dependency)
const timeAgo = (dateStr) => {
  try {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins  = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days  = Math.floor(diff / 86400000);
    const months = Math.floor(days / 30);
    if (mins  < 1)   return 'just now';
    if (mins  < 60)  return `${mins}m ago`;
    if (hours < 24)  return `${hours}h ago`;
    if (days  < 30)  return `${days}d ago`;
    if (months < 12) return `${months}mo ago`;
    return `${Math.floor(months / 12)}y ago`;
  } catch { return ''; }
};

const StarDisplay = ({ rating, size = 14 }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((s) => (
      <Star
        key={s}
        size={size}
        strokeWidth={1.5}
        className={s <= rating ? 'text-amber-400 fill-amber-400' : 'text-dark-200 fill-dark-200'}
      />
    ))}
  </div>
);

const ReviewCard = ({ review }) => {
  const { currentUser, deleteReview, markHelpful } = useShop();

  const isOwn   = currentUser?.email === review.userId;
  const isAdmin = currentUser?.email === 'admin@trendhive.com';
  const canDel  = isOwn || isAdmin;
  const hasVoted = (review.helpfulBy || []).includes(currentUser?.email);

  const initials = review.userName
    ? review.userName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <div className="flex gap-4 py-5 border-b border-dark-100 last:border-0 group">
      {/* Avatar */}
      <div className="flex-shrink-0">
        {review.userAvatar ? (
          <img
            src={review.userAvatar}
            alt={review.userName}
            className="w-10 h-10 rounded-full object-cover border border-dark-100"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center text-xs font-bold text-white shadow-sm flex-shrink-0">
            {initials}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3 mb-1.5">
          <div>
            <p className="text-sm font-bold text-dark-900 leading-none">{review.userName}</p>
            <p className="text-xs text-dark-400 mt-0.5">{timeAgo(review.createdAt)}</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <StarDisplay rating={review.rating} size={13} />
            {canDel && (
              <button
                onClick={() => deleteReview(review.id)}
                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-red-50 text-dark-300 hover:text-red-500"
                title="Delete review"
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>
        </div>

        {review.title && (
          <p className="text-sm font-semibold text-dark-800 mb-1">{review.title}</p>
        )}
        <p className="text-sm text-dark-600 leading-relaxed">{review.body}</p>

        {/* Helpful */}
        <button
          onClick={() => markHelpful(review.id)}
          disabled={hasVoted || !currentUser}
          className={`mt-3 inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border transition-all ${
            hasVoted
              ? 'border-primary-200 bg-primary-50 text-primary-600 cursor-default'
              : 'border-dark-200 text-dark-500 hover:border-primary-300 hover:text-primary-600 hover:bg-primary-50'
          }`}
        >
          <ThumbsUp size={11} />
          Helpful{review.helpful > 0 ? ` (${review.helpful})` : ''}
        </button>
      </div>
    </div>
  );
};

export default ReviewCard;
export { StarDisplay };
