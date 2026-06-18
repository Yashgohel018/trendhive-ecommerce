// src/components/product/ProductCard.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Eye, Star, TrendingUp, Zap, BadgeCheck } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import StarRating from '../ui/StarRating';

const badgeConfig = {
  new:        { label: 'New',        className: 'bg-emerald-500 text-white' },
  bestseller: { label: 'Bestseller', className: 'bg-amber-500 text-white'   },
  trending:   { label: 'Trending',   className: 'bg-dark-700 text-white'  },
  sale:       { label: 'Sale',       className: 'bg-primary-600 text-white' },
};

const badgeIcon = {
  new:        Zap,
  bestseller: BadgeCheck,
  trending:   TrendingUp,
  sale:       Star,
};

const ProductCard = ({ product }) => {
  const { addToCart, toggleWishlist, isInWishlist, productRating, setQuickViewProduct } = useShop();
  const [addedToCart, setAddedToCart] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Live rating from submitted reviews; falls back to mock data
  const liveRating = productRating ? productRating(product.id) : { average: 0, count: 0 };
  const displayRating = liveRating.count > 0 ? liveRating.average : (product.rating || 0);
  const displayCount  = liveRating.count > 0 ? liveRating.count  : (product.reviewCount || 0);

  const wishlisted = isInWishlist(product.id);
  const badge  = badgeConfig[product.badgeType];
  const BadgeIconComp = product.badgeType ? badgeIcon[product.badgeType] : null;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const size = product.sizes?.[0] || 'M';
    // Use the first color, or a default
    const color = product.colors?.[0] || '#FFFFFF';
    const success = addToCart(product, size, color, 1);
    if (success) {
      setAddedToCart(true);
      setTimeout(() => setAddedToCart(false), 2000);
    }
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const discount = product.discount || Math.round(
    ((product.price - product.salePrice) / product.price) * 100
  );

  return (
    <Link to={`/product/${product.slug}`} className="product-card group flex flex-col">

      {/* Image Area */}
      <div className="relative overflow-hidden bg-dark-50 aspect-[3/4] product-image-container">
        {imgError ? (
          <div className="absolute inset-0 flex items-center justify-center bg-dark-100">
            <Eye size={32} className="text-dark-300" strokeWidth={1.5} />
          </div>
        ) : (
          <img
            src={product.image}
            alt={product.name}
            className="product-card-image"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        )}

        {/* Overlay on hover */}
        <div className="product-card-overlay" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {badge && BadgeIconComp && (
            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold shadow-sm ${badge.className}`}>
              <BadgeIconComp size={10} strokeWidth={2.5} />
              {badge.label}
            </span>
          )}
          {discount > 0 && (
            <span className="inline-flex items-center px-2 py-1 rounded-lg text-[11px] font-bold bg-red-600 text-white shadow-sm">
              -{discount}%
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          onClick={handleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-all duration-200 ${
            wishlisted
              ? 'bg-primary-600 text-white scale-110'
              : 'bg-white text-dark-400 lg:hover:text-primary-600 lg:hover:scale-110'
          }`}
        >
          <Heart size={15} fill={wishlisted ? 'currentColor' : 'none'} strokeWidth={2} />
        </button>

        {/* Quick Actions (Floating side-by-side pills) */}
        <div className="absolute bottom-3 left-3 right-3 z-10 hidden lg:flex gap-2 hover-actions">
          {/* Quick View Button */}
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setQuickViewProduct(product); }}
            title="Quick View"
            className="flex-1 py-2.5 rounded-xl bg-white/95 dark:bg-dark-900/95 backdrop-blur-sm border border-dark-100 dark:border-dark-800 text-[11px] font-bold text-dark-700 dark:text-dark-300 hover:bg-primary-600 hover:text-white dark:hover:bg-primary-600 dark:hover:text-white hover:border-transparent transition-all duration-150 flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Eye size={13} strokeWidth={2.5} />
            <span className="hover-action-text">Quick View</span>
          </button>
          
          {/* Quick Add Button */}
          <button
            onClick={handleAddToCart}
            title={addedToCart ? 'Added to Cart' : 'Quick Add'}
            className={`flex-1 py-2.5 rounded-xl text-[11px] font-bold transition-all duration-150 flex items-center justify-center gap-1.5 shadow-sm ${
              addedToCart
                ? 'bg-emerald-600 text-white'
                : 'bg-[#111111] dark:bg-[#f5f5f5] text-white dark:text-[#0a0a0a] hover:bg-[#333333] dark:hover:bg-[#d4d4d4] hover:text-white dark:hover:text-[#0a0a0a]'
            }`}
          >
            <ShoppingBag size={13} strokeWidth={2.5} />
            <span className="hover-action-text">{addedToCart ? 'Added!' : 'Quick Add'}</span>
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="flex flex-col gap-1.5 p-3.5 flex-1">
        {/* Brand */}
        <p className="text-[11px] font-semibold text-dark-400 uppercase tracking-widest">{product.brand}</p>

        {/* Name */}
        <h3 className="product-card-title">
          {product.name}
        </h3>

        {/* Rating — live from reviews */}
        <StarRating rating={displayRating} reviewCount={displayCount} size={12} />

        {/* Price */}
        <div className="flex items-baseline gap-2 mt-auto pt-2">
          <span className="text-base font-bold text-dark-950">
            ₹{product.salePrice.toLocaleString('en-IN')}
          </span>
          {product.price !== product.salePrice && (
            <span className="text-xs text-dark-400 line-through">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
          )}
        </div>

        {/* Color dots */}
        {product.colors?.length > 0 && (
          <div className="flex items-center gap-1.5 mt-1">
            {product.colors.slice(0, 4).map((color, i) => (
              <span
                key={i}
                title={color}
                className="w-3.5 h-3.5 rounded-full border border-dark-200 flex-shrink-0"
                style={{ backgroundColor: color }}
              />
            ))}
            {product.colors.length > 4 && (
              <span className="text-[10px] text-dark-400">+{product.colors.length - 4}</span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
};

export default ProductCard;
