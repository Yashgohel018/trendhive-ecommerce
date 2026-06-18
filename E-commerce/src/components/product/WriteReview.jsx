// src/components/product/WriteReview.jsx
import { useState } from 'react';
import { Star, Send } from 'lucide-react';
import { useShop } from '../../context/ShopContext';

const RATING_LABELS = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

const WriteReview = ({ productId, onSubmitted }) => {
  const { currentUser, addReview, reviews } = useShop();
  const [hoveredStar, setHoveredStar] = useState(0);
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Check if this user already reviewed this product
  const alreadyReviewed = currentUser
    ? reviews.some((r) => r.productId === productId && r.userId === currentUser.email)
    : false;

  if (!currentUser) {
    return (
      <div className="bg-dark-50 rounded-2xl p-6 text-center border border-dark-100">
        <div className="w-12 h-12 rounded-full bg-primary-50 flex items-center justify-center mx-auto mb-3">
          <Star size={22} className="text-primary-500" />
        </div>
        <p className="text-sm font-semibold text-dark-700 mb-1">Sign in to write a review</p>
        <p className="text-xs text-dark-400">Share your experience with other shoppers</p>
      </div>
    );
  }

  if (alreadyReviewed) {
    return (
      <div className="bg-emerald-50 rounded-2xl p-5 border border-emerald-100 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
          <Star size={18} className="text-emerald-500 fill-emerald-500" />
        </div>
        <div>
          <p className="text-sm font-bold text-emerald-700">You've already reviewed this product</p>
          <p className="text-xs text-emerald-600 mt-0.5">Your review is helping other shoppers make better decisions!</p>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const ok = addReview(productId, { rating, title, body });
    if (ok) {
      setRating(0);
      setTitle('');
      setBody('');
      onSubmitted?.();
    }
    setSubmitting(false);
  };

  const activeStars = hoveredStar || rating;

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl border border-dark-100 shadow-sm p-6 space-y-4"
    >
      <h4 className="text-sm font-bold text-dark-900 uppercase tracking-wider">Write a Review</h4>

      {/* Star Picker */}
      <div>
        <p className="text-xs text-dark-500 font-medium mb-2">Your Rating *</p>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                type="button"
                onMouseEnter={() => setHoveredStar(s)}
                onMouseLeave={() => setHoveredStar(0)}
                onClick={() => setRating(s)}
                className="transition-transform hover:scale-110 focus:outline-none"
                aria-label={`${s} star${s > 1 ? 's' : ''}`}
              >
                <Star
                  size={26}
                  strokeWidth={1.5}
                  className={`transition-colors duration-100 ${
                    s <= activeStars
                      ? 'text-amber-400 fill-amber-400 drop-shadow-sm'
                      : 'text-dark-200 fill-dark-100'
                  }`}
                />
              </button>
            ))}
          </div>
          {activeStars > 0 && (
            <span className="text-sm font-semibold text-dark-600 animate-fade-in">
              {RATING_LABELS[activeStars]}
            </span>
          )}
        </div>
      </div>

      {/* Title */}
      <div>
        <label className="text-xs text-dark-500 font-medium mb-1.5 block">
          Review Headline <span className="text-dark-300">(optional)</span>
        </label>
        <input
          type="text"
          maxLength={80}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Sum up your experience in a few words"
          className="w-full px-4 py-2.5 rounded-xl border border-dark-200 bg-white text-sm text-dark-900 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition-all"
        />
        <p className="text-[11px] text-dark-300 mt-1 text-right">{title.length}/80</p>
      </div>

      {/* Body */}
      <div>
        <label className="text-xs text-dark-500 font-medium mb-1.5 block">
          Your Review *
        </label>
        <textarea
          rows={4}
          maxLength={500}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Tell shoppers what you liked, what could be better, and whether you'd recommend this product..."
          className="w-full px-4 py-2.5 rounded-xl border border-dark-200 bg-white text-sm text-dark-900 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition-all resize-none"
        />
        <p className="text-[11px] text-dark-300 mt-1 text-right">{body.length}/500</p>
      </div>

      <button
        type="submit"
        disabled={submitting || rating === 0 || !body.trim()}
        className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-dark-950 text-white text-sm font-semibold hover:bg-dark-800 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <Send size={14} />
        {submitting ? 'Submitting…' : 'Submit Review'}
      </button>
    </form>
  );
};

export default WriteReview;
