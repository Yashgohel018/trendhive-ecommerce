// src/components/ui/StarRating.jsx
import { Star } from 'lucide-react';

const StarRating = ({ rating, reviewCount, size = 14, showCount = true }) => {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => {
          const filled   = rating >= star;
          const halfFill = !filled && rating >= star - 0.5;
          return (
            <span key={star} className="relative inline-block">
              {/* background (empty) star */}
              <Star size={size} className="text-dark-200" fill="currentColor" />
              {/* foreground (filled) overlay */}
              {(filled || halfFill) && (
                <span
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: halfFill ? '50%' : '100%' }}
                >
                  <Star size={size} className="text-amber-400" fill="currentColor" />
                </span>
              )}
            </span>
          );
        })}
      </div>
      {showCount && reviewCount !== undefined && (
        <span className="text-xs text-dark-400 font-medium">({reviewCount.toLocaleString()})</span>
      )}
    </div>
  );
};

export default StarRating;
