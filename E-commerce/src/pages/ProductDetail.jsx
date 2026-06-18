// src/pages/ProductDetail.jsx
import { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Truck, RotateCcw, ShieldCheck, Plus, Minus, Star, ChevronRight, Share2, Ruler } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import ProductCard from '../components/product/ProductCard';
import StarRating from '../components/ui/StarRating';
import ReviewCard from '../components/product/ReviewCard';
import WriteReview from '../components/product/WriteReview';
import { toast } from 'react-hot-toast';
import { getColorName } from '../data/mockData';
import SizeFinderModal from '../components/product/SizeFinderModal';

const MOCK_SPECS = {
  material: 'Premium cotton-poly blend for durability and comfort',
  fit: 'Regular straight-fit, true to size',
  pattern: 'Solid dyed pattern with high color retention',
  washCare: 'Machine wash cold with like colors, tumble dry low, cool iron if needed',
  origin: 'Made in India',
};

const ProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isInWishlist, productsList, reviews, productRating, addToRecentlyViewed, recentlyViewed } = useShop();

  // Find product from live context list (falls back to mockData via context init)
  const product = useMemo(() => (productsList || []).find((p) => p.slug === slug), [slug, productsList]);

  // States
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [sizeFinderOpen, setSizeFinderOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('description');
  const [pincode, setPincode] = useState('');
  const [deliveryMessage, setDeliveryMessage] = useState('');
  const [deliveryStatus, setDeliveryStatus] = useState('idle'); // 'idle' | 'success' | 'error'
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const cutoff = new Date();
      cutoff.setHours(17, 0, 0, 0); // 5 PM cut-off

      if (now.getTime() > cutoff.getTime()) {
        cutoff.setDate(cutoff.getDate() + 1);
      }

      const diff = cutoff.getTime() - now.getTime();
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      return `${hours}h ${minutes}m ${seconds}s`;
    };

    setTimeLeft(calculateTimeLeft());
    const interval = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const getEstimatedDeliveryDate = (pincodeValue) => {
    const today = new Date();
    const addedDays = pincodeValue.endsWith('2') || pincodeValue.endsWith('4') || pincodeValue.endsWith('6') || pincodeValue.endsWith('8') || pincodeValue.endsWith('0') ? 2 : 4;
    const deliveryDate = new Date(today);
    deliveryDate.setDate(today.getDate() + addedDays);

    const options = { weekday: 'long', month: 'long', day: 'numeric' };
    return deliveryDate.toLocaleDateString('en-US', options);
  };

  // Reset page selections when product changes
  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes?.[0] || '');
      setSelectedColor(product.colors?.[0] || '');
      setQuantity(1);
      setSizeFinderOpen(false);
      setDeliveryMessage('');
      setDeliveryStatus('idle');
      setPincode('');
      window.scrollTo(0, 0);
      // Track this product as recently viewed
      addToRecentlyViewed(product);
    }
  }, [product]);

  if (!product) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <h2 className="font-display text-3xl font-bold text-dark-900 mb-2">Product Not Found</h2>
        <p className="text-dark-500 mb-6 max-w-sm">
          We couldn't find the product you're looking for. It may have been removed or the URL is incorrect.
        </p>
        <Link to="/products" className="btn-primary">
          Back to Catalog
        </Link>
      </div>
    );
  }

  const isWishlisted = isInWishlist(product.id);
  const discount = product.discount || Math.round(((product.price - product.salePrice) / product.price) * 100);

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error('Please select a size');
      return;
    }
    if (!selectedColor) {
      toast.error('Please select a color');
      return;
    }
    addToCart(product, selectedSize, selectedColor, quantity);
  };

  const handleBuyNow = () => {
    if (!selectedSize) {
      toast.error('Please select a size');
      return;
    }
    if (!selectedColor) {
      toast.error('Please select a color');
      return;
    }
    const success = addToCart(product, selectedSize, selectedColor, quantity);
    if (success) {
      navigate('/cart');
    }
  };

  const handlePincodeCheck = (e) => {
    e.preventDefault();
    if (!pincode.trim()) {
      setDeliveryStatus('error');
      setDeliveryMessage('Please enter a pincode');
      return;
    }
    if (!/^\d{6}$/.test(pincode.trim())) {
      setDeliveryStatus('error');
      setDeliveryMessage('Please enter a valid 6-digit pincode');
      return;
    }

    setDeliveryStatus('idle');
    const loadingToast = toast.loading('Checking serviceability...');
    setTimeout(() => {
      toast.dismiss(loadingToast);
      // Simple mock logic: even codes get 2 days, odd codes get 4 days, starting with 9 gets unserviceable
      if (pincode.startsWith('9')) {
        setDeliveryStatus('error');
        setDeliveryMessage('Sorry, delivery is not available to this location');
      } else {
        setDeliveryStatus('success');
        const deliveryDateStr = getEstimatedDeliveryDate(pincode.trim());
        setDeliveryMessage(`Express delivery available! Estimated arrival: ${deliveryDateStr}.`);
      }
    }, 800);
  };

  // Find related products (same category, excluding current product)
  const relatedProducts = (productsList || [])
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  // Live rating from reviews
  const liveRating = productRating(product.id);
  const displayRating = liveRating.count > 0 ? liveRating.average : (product.rating || 0);
  const displayCount = liveRating.count > 0 ? liveRating.count : (product.reviewCount || 0);

  // Reviews for this product
  const productReviews = (reviews || []).filter((r) => r.productId === product.id);

  // Star distribution (5→1)
  const starDist = [5, 4, 3, 2, 1].map((s) => ({
    star: s,
    count: productReviews.filter((r) => r.rating === s).length,
  }));

  return (
    <div className="min-h-screen bg-dark-50/30 pb-16">
      {/* Breadcrumbs */}
      <div className="bg-white border-b border-dark-100 py-3.5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1.5 text-xs font-medium text-dark-500">
            <Link to="/" className="hover:text-primary-600 transition-colors">Home</Link>
            <ChevronRight size={12} className="text-dark-300" />
            <Link to="/products" className="hover:text-primary-600 transition-colors">Catalog</Link>
            <ChevronRight size={12} className="text-dark-300" />
            <Link to={`/products?category=${product.category.toLowerCase()}`} className="hover:text-primary-600 transition-colors">{product.category}</Link>
            <ChevronRight size={12} className="text-dark-300" />
            <span className="text-dark-900 truncate font-semibold">{product.name}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="bg-white rounded-3xl border border-dark-100 p-4 sm:p-8 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">

            {/* ── Left Column: Media Gallery ──────────────── */}
            <div className="lg:col-span-6 flex flex-col gap-4">
              <div className="relative aspect-[3/4] bg-dark-50 rounded-2xl overflow-hidden group border border-dark-100">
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
                {product.badge && (
                  <span className="absolute top-4 left-4 translate-y-7 px-2.5 py-1 rounded-xl text-xs font-bold bg-primary-600 text-white shadow-md">
                    {product.badge}
                  </span>
                )}
              </div>
            </div>

            {/* ── Right Column: Configuration & CTAs ───────── */}
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                {/* Brand */}
                <p className="text-xs sm:text-sm font-bold text-dark-400 uppercase tracking-widest mb-1.5">{product.brand}</p>

                {/* Title */}
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-dark-950 leading-tight mb-3">
                  {product.name}
                </h1>

                {/* Rating */}
                <div className="flex items-center gap-3 mb-6">
                  <StarRating rating={displayRating} reviewCount={displayCount} size={15} />
                  <span className="w-1.5 h-1.5 rounded-full bg-dark-200" />
                  <span className="text-xs text-dark-500 font-medium">{product.inStock ? 'In Stock' : 'Out of Stock'}</span>
                </div>

                {/* Price */}
                <div className="flex items-baseline gap-3 mb-6 p-4 rounded-2xl bg-dark-50/50 border border-dark-100/50">
                  <span className="text-2xl sm:text-3xl font-bold text-dark-950">
                    ₹{product.salePrice.toLocaleString('en-IN')}
                  </span>
                  {product.price !== product.salePrice && (
                    <>
                      <span className="text-base text-dark-400 line-through">
                        ₹{product.price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-lg px-2 py-0.5 ml-1">
                        Save ₹{(product.price - product.salePrice).toLocaleString('en-IN')}
                      </span>
                    </>
                  )}
                </div>

                {/* Colors Selection */}
                {product.colors?.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-xs font-bold text-dark-500 uppercase tracking-wider mb-2.5">
                      Select Color: <span className="text-dark-800 font-semibold">{getColorName(selectedColor)}</span>
                    </h3>
                    <div className="flex flex-wrap gap-2.5">
                      {product.colors.map((color, i) => (
                        <button
                          key={i}
                          onClick={() => setSelectedColor(color)}
                          className={`w-9 h-9 rounded-full border flex-shrink-0 flex items-center justify-center transition-all ${selectedColor === color
                              ? 'border-primary-600 ring-2 ring-primary-500/20 scale-105 shadow-sm'
                              : 'border-dark-200 hover:scale-105'
                            }`}
                          style={{ backgroundColor: color }}
                          title={getColorName(color)}
                        >
                          {selectedColor === color && (
                            <span
                              className={`w-2.5 h-2.5 rounded-full ${color.toLowerCase() === '#ffffff' ? 'bg-dark-950' : 'bg-white'
                                }`}
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sizes Selection */}
                {product.sizes?.length > 0 && (
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2.5">
                      <h3 className="text-xs font-bold text-dark-500 uppercase tracking-wider">
                        Select Size: <span className="text-dark-800 font-semibold">{selectedSize}</span>
                      </h3>
                      <button
                        type="button"
                        onClick={() => setSizeFinderOpen(true)}
                        className="text-xs font-bold text-primary-600 hover:text-primary-700 hover:underline flex items-center gap-1 transition-colors"
                      >
                        <Ruler size={13} strokeWidth={2.5} />
                        Find Your Fit / Size Guide
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {product.sizes.map((size) => (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          className={`min-w-[42px] h-10 px-3.5 rounded-xl text-xs font-semibold border flex items-center justify-center transition-all ${selectedSize === size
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

                {/* Quantity Selection */}
                <div className="mb-8">
                  <h3 className="text-xs font-bold text-dark-500 uppercase tracking-wider mb-2.5">Quantity</h3>
                  <div className="inline-flex items-center border border-dark-200 rounded-xl bg-white p-1">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-dark-500 hover:bg-dark-50 transition-colors disabled:opacity-40"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-10 text-center text-sm font-semibold text-dark-900">{quantity}</span>
                    <button
                      onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                      disabled={quantity >= 10}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-dark-500 hover:bg-dark-50 transition-colors disabled:opacity-40"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-dark-100">
                <button
                  onClick={handleAddToCart}
                  className="flex-1 py-3.5 rounded-full bg-white border-2 border-dark-950 text-dark-950 hover:bg-dark-50 font-semibold text-sm flex items-center justify-center gap-2 transition-all"
                >
                  <ShoppingBag size={16} />
                  Add to Cart
                </button>
                <button
                  onClick={handleBuyNow}
                  className="flex-1 py-3.5 rounded-full bg-primary-600 hover:bg-primary-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all"
                >
                  Buy Now
                </button>

                {/* Wishlist Button */}
                <button
                  onClick={() => toggleWishlist(product)}
                  className={`w-12 h-12 rounded-full border-2 flex items-center justify-center flex-shrink-0 self-center sm:self-auto transition-all ${isWishlisted
                      ? 'border-primary-600 text-white bg-primary-600 shadow-md scale-105'
                      : 'border-dark-200 text-dark-500 hover:border-dark-400 hover:text-dark-700'
                    }`}
                  aria-label="Wishlist"
                >
                  <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} strokeWidth={2} />
                </button>
              </div>
            </div>

          </div>

          {/* ── Shipping Estimator & Details Accordion ──── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mt-12 pt-8 border-t border-dark-100">

            {/* Pincode Estimator */}
            <div className="lg:col-span-6">
              {/* Urgency countdown */}
              <div className="mb-5 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-200 flex items-center gap-2.5 text-xs font-semibold">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
                </span>
                <span>
                  Order within <span className="font-mono font-bold bg-amber-500/20 px-1.5 py-0.5 rounded">{timeLeft}</span> for dispatch <span className="underline decoration-dotted font-bold">Today</span>!
                </span>
              </div>

              <h3 className="text-sm font-bold text-dark-800 uppercase tracking-wide mb-3 flex items-center gap-2">
                <Truck size={16} className="text-primary-600" />
                Check Delivery
              </h3>
              <form onSubmit={handlePincodeCheck} className="flex gap-2 max-w-sm">
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-digit pincode"
                  className="flex-1 px-4 py-2.5 rounded-xl border border-dark-200 bg-white text-sm text-dark-900 focus:outline-none focus:ring-2 focus:ring-primary-400"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-dark-950 text-white text-sm font-semibold hover:bg-dark-800 transition-colors"
                >
                  Check
                </button>
              </form>

              {deliveryMessage && (
                <p className={`text-xs font-semibold mt-3 ${deliveryStatus === 'success' ? 'text-emerald-600' : 'text-red-500'
                  }`}>
                  {deliveryMessage}
                </p>
              )}

              {/* Secure badges */}
              <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-dark-100/50">
                <div className="flex flex-col items-center text-center">
                  <div className="w-10 h-10 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center mb-2">
                    <ShieldCheck size={20} />
                  </div>
                  <span className="text-[11px] font-bold text-dark-800">100% Genuine</span>
                </div>
                <div className="flex flex-col items-center text-center">
                  <div className="w-10 h-10 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center mb-2">
                    <RotateCcw size={20} />
                  </div>
                  <span className="text-[11px] font-bold text-dark-800">30 Days Returns</span>
                </div>
                <div className="flex flex-col items-center text-center">
                  <div className="w-10 h-10 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center mb-2">
                    <Truck size={20} />
                  </div>
                  <span className="text-[11px] font-bold text-dark-800">Free Shipping</span>
                </div>
              </div>
            </div>

            {/* Information Accordion Tabs */}
            <div className="lg:col-span-6">
              <div className="flex border-b border-dark-100 mb-4">
                {[
                  { id: 'description', label: 'Description' },
                  { id: 'specifications', label: 'Specifications' },
                  { id: 'returns', label: 'Care & Returns' },
                  { id: 'reviews', label: `Reviews${productReviews.length > 0 ? ` (${productReviews.length})` : ''}` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2.5 text-xs sm:text-sm font-bold border-b-2 -mb-[2px] transition-colors ${activeTab === tab.id
                        ? 'border-primary-600 text-primary-600'
                        : 'border-transparent text-dark-500 hover:text-dark-800'
                      }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="text-xs sm:text-sm text-dark-600 leading-relaxed min-h-[120px]">
                {activeTab === 'description' && (
                  <div className="space-y-2.5">
                    <p>
                      Elevate your everyday wardrobe with the {product.name}. Carefully crafted from select, breathable fabric textures, this piece features classic detailing combined with a contemporary fit profile.
                    </p>
                    <p>
                      Designed to be styled effortlessly for both semi-formal functions and casual outings, it stands as an essential addition to any curated seasonal apparel set.
                    </p>
                  </div>
                )}

                {activeTab === 'specifications' && (
                  <div className="border border-dark-100 rounded-2xl overflow-hidden bg-dark-50/20">
                    <table className="w-full text-left border-collapse">
                      <tbody>
                        {[
                          { key: 'Category', value: product.category },
                          { key: 'Brand', value: product.brand },
                          { key: 'Material', value: MOCK_SPECS.material },
                          { key: 'Fitting', value: MOCK_SPECS.fit },
                          { key: 'Pattern', value: MOCK_SPECS.pattern },
                          { key: 'Origin', value: MOCK_SPECS.origin },
                        ].map((row, index) => (
                          <tr key={index} className="border-b border-dark-100/50 last:border-0 hover:bg-dark-50/40 transition-colors">
                            <td className="px-4 py-3 font-bold text-dark-700 bg-dark-50/40 w-1/3">{row.key}</td>
                            <td className="px-4 py-3 text-dark-600">{row.value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {activeTab === 'returns' && (
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-bold text-dark-800 mb-1 text-xs uppercase tracking-wide">Wash & Care Instructions:</h4>
                      <p>{MOCK_SPECS.washCare}</p>
                    </div>
                    <div>
                      <h4 className="font-bold text-dark-800 mb-1 text-xs uppercase tracking-wide">Return & Exchange Policy:</h4>
                      <p>
                        We offer a 30-day hassle-free return and exchange policy. Items must be unworn, unwashed, and in their original packaging with tags intact. Returns are processed free of charge.
                      </p>
                    </div>
                  </div>
                )}

                {/* ── Reviews Tab ────────────────────────── */}
                {activeTab === 'reviews' && (
                  <div className="space-y-5">

                    {/* Rating Summary */}
                    {productReviews.length > 0 && (
                      <div className="flex gap-6 p-4 bg-dark-50 rounded-2xl border border-dark-100">
                        {/* Big Average */}
                        <div className="flex flex-col items-center justify-center flex-shrink-0 pr-6 border-r border-dark-100">
                          <span className="text-4xl font-black text-dark-950">{displayRating.toFixed(1)}</span>
                          <div className="flex gap-0.5 mt-1">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star key={s} size={12} strokeWidth={1.5}
                                className={s <= Math.round(displayRating) ? 'text-amber-400 fill-amber-400' : 'text-dark-200 fill-dark-200'}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-dark-400 mt-1">{productReviews.length} review{productReviews.length !== 1 ? 's' : ''}</span>
                        </div>
                        {/* Distribution Bars */}
                        <div className="flex-1 space-y-1.5">
                          {starDist.map(({ star, count }) => {
                            const pct = productReviews.length > 0 ? (count / productReviews.length) * 100 : 0;
                            return (
                              <div key={star} className="flex items-center gap-2">
                                <span className="text-xs text-dark-500 w-5 text-right">{star}</span>
                                <Star size={10} strokeWidth={1.5} className="text-amber-400 fill-amber-400 flex-shrink-0" />
                                <div className="flex-1 h-1.5 bg-dark-200 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-amber-400 rounded-full transition-all duration-500"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                                <span className="text-xs text-dark-400 w-4">{count}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Write Review Form */}
                    <WriteReview productId={product.id} />

                    {/* Review List */}
                    {productReviews.length > 0 ? (
                      <div className="divide-y divide-dark-50">
                        {productReviews.map((review) => (
                          <ReviewCard key={review.id} review={review} />
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-10">
                        <div className="w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-3">
                          <Star size={24} className="text-amber-400" strokeWidth={1.5} />
                        </div>
                        <p className="text-sm font-semibold text-dark-700">No reviews yet</p>
                        <p className="text-xs text-dark-400 mt-1">Be the first to share your experience!</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* ── Related Products Carousel ────────────────── */}
        {relatedProducts.length > 0 && (
          <div className="mt-16">
            <h2 className="font-display text-2xl font-bold text-dark-950 mb-6">
              You May Also Like
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}

        {/* ── Recently Viewed ──────────────────────────── */}
        {(() => {
          const others = recentlyViewed.filter((p) => p.id !== product.id);
          if (others.length === 0) return null;
          return (
            <div className="mt-16">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-2xl font-bold text-dark-950">Recently Viewed</h2>
                <span className="text-xs text-dark-400 font-medium">{others.length} item{others.length > 1 ? 's' : ''}</span>
              </div>
              <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
                {others.map((p) => (
                  <div key={p.id} className="flex-shrink-0 w-44">
                    <ProductCard product={p} />
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

      </div>

      {/* Size Finder Modal */}
      <SizeFinderModal
        isOpen={sizeFinderOpen}
        onClose={() => setSizeFinderOpen(false)}
        product={product}
        onSelectSize={setSelectedSize}
        currentSelectedSize={selectedSize}
      />
    </div>
  );
};

export default ProductDetail;
