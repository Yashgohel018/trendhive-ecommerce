// src/components/product/QuickViewModal.jsx
import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { X, Heart, ShoppingBag, Star, Plus, Minus, ExternalLink } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { toast } from 'react-hot-toast';
import { getColorName } from '../../data/mockData';

const QuickViewModal = ({ product, onClose }) => {
  const { addToCart, toggleWishlist, isInWishlist, productRating } = useShop();
  const [selectedSize, setSelectedSize] = useState(product?.sizes?.[0] || '');
  const [selectedColor, setSelectedColor] = useState(product?.colors?.[0] || '');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const wishlisted = isInWishlist(product?.id);
  const liveRating = productRating ? productRating(product?.id) : { average: 0, count: 0 };
  const displayRating = liveRating.count > 0 ? liveRating.average : (product?.rating || 0);
  const displayCount  = liveRating.count > 0 ? liveRating.count  : (product?.reviewCount || 0);
  const discount = product?.discount || Math.round(((product?.price - product?.salePrice) / product?.price) * 100);

  // Close on Escape
  const handleKey = useCallback((e) => {
    if (e.key === 'Escape') onClose();
  }, [onClose]);

  useEffect(() => {
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [handleKey]);

  if (!product) return null;

  const handleAddToCart = () => {
    if (!selectedSize) { toast.error('Select a size'); return; }
    if (!selectedColor) { toast.error('Select a color'); return; }
    setAdding(true);
    const ok = addToCart(product, selectedSize, selectedColor, quantity);
    if (ok) {
      setTimeout(() => { setAdding(false); onClose(); }, 800);
    } else {
      setAdding(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[200] bg-dark-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-3xl border border-dark-100 max-w-3xl w-full shadow-2xl animate-scale-in overflow-hidden">

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-dark-100 hover:bg-dark-200 flex items-center justify-center text-dark-600 hover:text-dark-900 transition-all"
        >
          <X size={16} />
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-2">

          {/* Image */}
          <div className="relative bg-dark-50 aspect-[3/4] sm:aspect-auto">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {discount > 0 && (
              <span className="absolute top-4 left-4 px-2.5 py-1 rounded-xl text-xs font-bold bg-red-600 text-white shadow-md">
                -{discount}% OFF
              </span>
            )}
          </div>

          {/* Details */}
          <div className="p-6 flex flex-col gap-4 overflow-y-auto max-h-[80vh]">
            {/* Brand & title */}
            <div>
              <p className="text-xs font-bold text-dark-400 uppercase tracking-widest mb-1">{product.brand}</p>
              <h2 className="font-display text-xl font-bold text-dark-950 leading-tight">{product.name}</h2>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-2">
              <div className="flex gap-0.5">
                {[1,2,3,4,5].map((s) => (
                  <Star key={s} size={13} strokeWidth={1.5}
                    className={s <= Math.round(displayRating) ? 'text-amber-400 fill-amber-400' : 'text-dark-200 fill-dark-200'}
                  />
                ))}
              </div>
              <span className="text-xs text-dark-500 font-medium">
                {displayRating > 0 ? displayRating.toFixed(1) : '—'} ({displayCount})
              </span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 p-3.5 rounded-xl bg-dark-50/60 border border-dark-100/50">
              <span className="text-2xl font-bold text-dark-950">
                ₹{product.salePrice?.toLocaleString('en-IN')}
              </span>
              {product.price !== product.salePrice && (
                <>
                  <span className="text-sm text-dark-400 line-through">₹{product.price?.toLocaleString('en-IN')}</span>
                  <span className="text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-lg px-2 py-0.5">
                    Save ₹{(product.price - product.salePrice)?.toLocaleString('en-IN')}
                  </span>
                </>
              )}
            </div>

            {/* Color */}
            {product.colors?.length > 0 && (
              <div>
                <p className="text-xs font-bold text-dark-500 uppercase tracking-wider mb-2">
                  Color: <span className="text-dark-800 font-semibold normal-case">{getColorName(selectedColor)}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedColor(color)}
                      title={getColorName(color)}
                      aria-label={getColorName(color)}
                      className={`w-8 h-8 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                        selectedColor === color
                          ? 'border-primary-600 ring-2 ring-primary-400/30 scale-110'
                          : 'border-dark-200 hover:scale-105'
                      }`}
                      style={{ backgroundColor: color }}
                    >
                      {selectedColor === color && (
                        <span className={`w-2 h-2 rounded-full ${color.toLowerCase() === '#ffffff' ? 'bg-dark-950' : 'bg-white'}`} />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size */}
            {product.sizes?.length > 0 && (
              <div>
                <p className="text-xs font-bold text-dark-500 uppercase tracking-wider mb-2">
                  Size: <span className="text-dark-800 font-semibold">{selectedSize}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[38px] h-9 px-3 rounded-xl text-xs font-semibold border transition-all ${
                        selectedSize === size
                          ? 'bg-dark-950 border-dark-950 text-white shadow-sm'
                          : 'bg-white border-dark-200 text-dark-700 hover:border-dark-400'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center gap-3">
              <p className="text-xs font-bold text-dark-500 uppercase tracking-wider">Qty:</p>
              <div className="inline-flex items-center border border-dark-200 rounded-xl bg-white p-0.5">
                <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-dark-500 hover:bg-dark-50 transition-colors disabled:opacity-40">
                  <Minus size={12} />
                </button>
                <span className="w-8 text-center text-sm font-semibold text-dark-900">{quantity}</span>
                <button onClick={() => setQuantity((q) => Math.min(10, q + 1))} disabled={quantity >= 10}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-dark-500 hover:bg-dark-50 transition-colors disabled:opacity-40">
                  <Plus size={12} />
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2.5 mt-auto pt-2 border-t border-dark-100">
              <button
                onClick={handleAddToCart}
                disabled={adding}
                className={`flex-1 py-3 rounded-full font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
                  adding
                    ? 'bg-emerald-600 text-white'
                    : 'bg-dark-950 hover:bg-dark-800 text-white shadow-md'
                }`}
              >
                <ShoppingBag size={15} />
                {adding ? 'Added!' : 'Add to Cart'}
              </button>

              <button
                onClick={() => toggleWishlist(product)}
                className={`w-12 h-12 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                  wishlisted
                    ? 'border-primary-600 bg-primary-600 text-white'
                    : 'border-dark-200 text-dark-500 hover:border-primary-400 hover:text-primary-600'
                }`}
              >
                <Heart size={16} fill={wishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>

            {/* Full detail link */}
            <Link
              to={`/product/${product.slug}`}
              onClick={onClose}
              className="text-xs text-center text-primary-600 hover:text-primary-700 font-semibold flex items-center justify-center gap-1 transition-colors"
            >
              <ExternalLink size={11} />
              View Full Product Page
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default QuickViewModal;
