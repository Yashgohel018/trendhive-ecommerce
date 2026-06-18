// src/pages/Wishlist.jsx
import { Link } from 'react-router-dom';
import { Heart, ArrowRight, ShoppingCart, Trash2, Tag } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { toast } from 'react-hot-toast';

const Wishlist = () => {
  const { wishlist, wishlistCount, toggleWishlist, addToCart } = useShop();

  const handleMoveToCart = (product) => {
    // Select first available size & color from the product catalog
    const size = product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'M';
    const color = product.colors && product.colors.length > 0 ? product.colors[0] : 'Default';

    // Add item to cart
    const success = addToCart(product, size, color, 1);
    if (success !== false) {
      // Remove item from wishlist
      toggleWishlist(product);
      toast.success(`Moved "${product.name}" to your Cart!`);
    }
  };

  // Limit check (SRS constraint)
  const isLimitReached = wishlistCount >= 100;

  if (wishlistCount === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 bg-dark-50/20">
        <div className="w-24 h-24 rounded-full bg-dark-100 flex items-center justify-center mb-6">
          <Heart size={42} className="text-dark-300 animate-pulse" strokeWidth={1.5} />
        </div>
        <h2 className="font-display text-2xl font-bold text-dark-900 mb-2">Your Wishlist is Empty</h2>
        <p className="text-dark-500 mb-8 max-w-sm text-sm">
          Save items you love here to easily find and purchase them later. Keep browsing to build your dream style list!
        </p>
        <Link to="/products" className="btn-primary flex items-center gap-2">
          Find Something You Love
          <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-50/30 py-10 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-dark-950 flex items-center gap-2">
              My Wishlist
            </h1>
            <p className="text-dark-400 text-sm mt-1">
              You have <span className="font-bold text-dark-700">{wishlistCount}</span> {wishlistCount === 1 ? 'item' : 'items'} saved
              {isLimitReached && (
                <span className="text-red-500 font-semibold ml-2">(Max limit of 100 items reached)</span>
              )}
            </p>
          </div>
          <Link
            to="/products"
            className="text-xs sm:text-sm font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1 transition-colors self-start sm:self-auto"
          >
            Continue Shopping
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Wishlist Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {wishlist.map((product) => {
            const hasPriceDrop = product.salePrice < product.price;
            const priceDifference = product.price - product.salePrice;

            return (
              <div 
                key={product.id} 
                className="group bg-white border border-dark-100 rounded-2xl overflow-hidden hover:shadow-md transition-all duration-200 flex flex-col justify-between relative"
              >
                {/* Image Container with overlays */}
                <div className="relative aspect-[3/4] bg-dark-50 overflow-hidden">
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    loading="lazy"
                  />

                  {/* Top-Right: Remove Cross Button */}
                  <button
                    onClick={() => toggleWishlist(product)}
                    className="absolute right-3 top-3 p-1.5 rounded-full bg-white/90 backdrop-blur-sm text-dark-400 hover:text-red-600 shadow transition-colors z-10"
                    title="Remove from Wishlist"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>

                  {/* Top-Left: Price Dropped Tag */}
                  {hasPriceDrop && (
                    <div className="absolute left-3 top-3 bg-black text-white font-extrabold text-[9px] uppercase tracking-wider px-2 py-1 rounded-md shadow flex items-center gap-1 z-10 animate-pulse">
                      <Tag size={10} className="fill-white text-black" />
                      ₹{priceDifference} Off
                    </div>
                  )}

                  {/* Out of Stock Overlay */}
                  {!product.inStock && (
                    <div className="absolute inset-0 bg-white/75 backdrop-blur-[1px] flex items-center justify-center z-10">
                      <span className="bg-dark-900 text-white font-bold text-[10px] uppercase tracking-widest px-3 py-1.5 rounded-full">
                        Out of Stock
                      </span>
                    </div>
                  )}
                </div>

                {/* Details Section */}
                <div className="p-4 flex flex-col flex-1 justify-between">
                  <div className="mb-3">
                    <span className="block text-[9px] font-bold text-dark-400 uppercase tracking-widest mb-0.5">
                      {product.brand}
                    </span>
                    <h3 className="text-xs sm:text-sm font-bold text-dark-900 line-clamp-1 group-hover:text-primary-600 transition-colors">
                      {product.name}
                    </h3>
                    
                    {/* Prices */}
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-sm font-black text-dark-950">
                        ₹{product.salePrice.toLocaleString()}
                      </span>
                      {hasPriceDrop && (
                        <span className="text-xs text-dark-400 line-through">
                          ₹{product.price.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* CTA Action button */}
                  <button
                    disabled={!product.inStock}
                    onClick={() => handleMoveToCart(product)}
                    className="w-full py-2.5 px-3 bg-dark-950 hover:bg-dark-800 disabled:bg-dark-100 disabled:text-dark-300 text-white rounded-xl text-xs font-bold tracking-wider uppercase transition-colors flex items-center justify-center gap-2 shadow-sm disabled:cursor-not-allowed"
                  >
                    <ShoppingCart size={13} />
                    Move to Cart
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};

export default Wishlist;
