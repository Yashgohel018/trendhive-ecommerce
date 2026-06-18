// src/pages/Cart.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag, Tag, Heart, ShieldCheck } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { products } from '../data/mockData';
import ProductCard from '../components/product/ProductCard';
import { toast } from 'react-hot-toast';
import usePageMeta from '../hooks/usePageMeta';

const Cart = () => {
  usePageMeta('Shopping Cart', 'Review your selected items and proceed to checkout at TrendHive.');
  const {
    cart,
    removeFromCart,
    updateCartQuantity,
    toggleWishlist,
    isInWishlist,
    cartSubtotal,
    cartTotalOriginal,
    appliedCoupon,
    setAppliedCoupon,
    coupons,
  } = useShop();

  const navigate = useNavigate();

  // Coupon state
  const [coupon, setCoupon] = useState('');
  const [couponError, setCouponError] = useState('');

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const code = coupon.trim().toUpperCase();
    if (!code) return;

    // Look up against live coupons from admin panel
    const matched = (coupons || []).find(c => c.code.toUpperCase() === code);

    if (!matched) {
      setCouponError('Invalid coupon code. Please check and try again.');
      toast.error('Invalid coupon code.');
      return;
    }
    if (!matched.isActive) {
      setCouponError('This coupon has been disabled and cannot be used.');
      toast.error('This coupon is currently disabled.');
      return;
    }
    if (matched.minOrderAmount > 0 && cartSubtotal < matched.minOrderAmount) {
      setCouponError(`Minimum order of ₹${matched.minOrderAmount} required for this coupon.`);
      toast.error(`Minimum order ₹${matched.minOrderAmount} required.`);
      return;
    }

    setAppliedCoupon(matched.code);
    setCouponError('');
    setCoupon('');
    const discStr = matched.type === 'PERCENTAGE'
      ? `${matched.discountValue}% off`
      : `₹${matched.discountValue} flat off`;
    toast.success(`Coupon "${matched.code}" applied! ${discStr}.`);
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon('');
    toast.success('Coupon removed.');
  };

  // Dynamic coupon discount calculation
  const matchedCoupon = (coupons || []).find(c => c.code === appliedCoupon && c.isActive);
  const couponDiscount = matchedCoupon
    ? matchedCoupon.type === 'PERCENTAGE'
      ? Math.round(cartSubtotal * (matchedCoupon.discountValue / 100))
      : Math.min(matchedCoupon.discountValue, cartSubtotal)
    : 0;

  // Free shipping above 999
  const shippingFee = cartSubtotal >= 999 || cartSubtotal === 0 ? 0 : 99;

  // Tax 12% included or added
  const gstTax = Math.round((cartSubtotal - couponDiscount) * 0.12);

  const grandTotal = cartSubtotal - couponDiscount + shippingFee + gstTax;

  const handleMoveToWishlist = (item) => {
    // Find original product object from mockData by ID
    const origProduct = products.find((p) => p.id === item.id);
    if (origProduct) {
      if (!isInWishlist(origProduct.id)) {
        toggleWishlist(origProduct);
      }
      removeFromCart(item.key);
      toast.success('Moved item to Wishlist');
    }
  };

  // Recommendations (exclude items currently in cart, pick first 4)
  const recommendations = products
    .filter((p) => !cart.some((item) => item.id === p.id))
    .slice(0, 4);

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 bg-dark-50/20">
        <div className="w-24 h-24 rounded-full bg-dark-100 flex items-center justify-center mb-6">
          <ShoppingBag size={42} className="text-dark-300" strokeWidth={1.5} />
        </div>
        <h2 className="font-display text-2xl font-bold text-dark-900 mb-2">Your Cart is Empty</h2>
        <p className="text-dark-500 mb-8 max-w-sm">
          Looks like you haven't added any styles to your cart yet. Explore our fresh arrivals and grab your favorites!
        </p>
        <Link to="/products" className="btn-primary">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-50/30 py-10 pb-28 md:pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-dark-950 mb-8">
          Shopping Cart
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* ── Left Side: Cart Items List ─────────────── */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            {cart.map((item) => (
              <div
                key={item.key}
                className="bg-white rounded-2xl border border-dark-100 p-4 flex gap-4 hover:shadow-sm transition-shadow"
              >
                {/* Thumbnail */}
                <Link to={`/product/${item.slug}`} className="w-24 sm:w-32 aspect-[3/4] bg-dark-50 rounded-xl overflow-hidden flex-shrink-0 border border-dark-100">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                {/* Details */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-bold text-dark-400 uppercase tracking-widest mb-0.5">{item.brand}</p>
                        <h3 className="text-sm sm:text-base font-semibold text-dark-900 leading-snug">
                          <Link to={`/product/${item.slug}`} className="hover:text-primary-600 transition-colors">
                            {item.name}
                          </Link>
                        </h3>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.key)}
                        className="text-dark-400 hover:text-red-600 p-1 rounded-lg hover:bg-red-50 transition-all"
                        title="Remove item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    {/* Meta options selected */}
                    <div className="flex flex-wrap items-center gap-3 mt-2">
                      <span className="inline-flex items-center gap-1 text-xs text-dark-500 font-medium">
                        Size: <span className="font-semibold text-dark-800">{item.size}</span>
                      </span>
                      <span className="w-1 h-1 rounded-full bg-dark-200" />
                      <span className="inline-flex items-center gap-1.5 text-xs text-dark-500 font-medium">
                        Color:
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-dark-200"
                          style={{ backgroundColor: item.color }}
                          title={item.color}
                        />
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    {/* Quantity controls */}
                    <div className="inline-flex items-center border border-dark-200 rounded-lg bg-white p-0.5">
                      <button
                        onClick={() => updateCartQuantity(item.key, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="w-7 h-7 rounded flex items-center justify-center text-dark-500 hover:bg-dark-50 disabled:opacity-40 transition-colors"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="w-8 text-center text-xs font-semibold text-dark-900">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item.key, item.quantity + 1)}
                        disabled={item.quantity >= 10}
                        className="w-7 h-7 rounded flex items-center justify-center text-dark-500 hover:bg-dark-50 disabled:opacity-40 transition-colors"
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    {/* Pricing */}
                    <div className="flex flex-col items-end">
                      <span className="text-base font-bold text-dark-950">
                        ₹{(item.salePrice * item.quantity).toLocaleString('en-IN')}
                      </span>
                      {item.price !== item.salePrice && (
                        <span className="text-xs text-dark-400 line-through">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions bottom */}
                  <div className="mt-3 pt-3 border-t border-dark-50 flex gap-4">
                    <button
                      onClick={() => handleMoveToWishlist(item)}
                      className="text-xs font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1"
                    >
                      <Heart size={12} />
                      Move to Wishlist
                    </button>
                  </div>
                </div>

              </div>
            ))}
          </div>

          {/* ── Right Side: Order Summary & Coupon ──────── */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            {/* Coupon Promo Card */}
            <div className="bg-white rounded-2xl border border-dark-100 p-5 shadow-sm">
              <h3 className="text-sm font-bold text-dark-800 uppercase tracking-wide mb-3 flex items-center gap-2">
                <Tag size={16} className="text-primary-600" />
                Apply Coupon
              </h3>

              {!appliedCoupon ? (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    placeholder="Enter coupon code..."
                    className="flex-1 px-4 py-2.5 rounded-xl border border-dark-200 bg-white text-xs text-dark-900 focus:outline-none focus:ring-2 focus:ring-primary-400 uppercase font-medium"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-dark-950 text-white text-xs font-semibold hover:bg-dark-800 transition-colors"
                  >
                    Apply
                  </button>
                </form>
              ) : (
                <div className="flex items-center justify-between p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl">
                  <div>
                    <p className="text-xs font-bold text-emerald-800 uppercase tracking-wide">
                      {appliedCoupon} APPLIED
                    </p>
                    <p className="text-[10px] text-emerald-600 mt-0.5">
                      {matchedCoupon?.type === 'PERCENTAGE'
                        ? `${matchedCoupon.discountValue}% off on subtotal`
                        : `₹${matchedCoupon?.discountValue} flat discount`}
                    </p>
                  </div>
                  <button
                    onClick={handleRemoveCoupon}
                    className="text-xs font-bold text-red-600 hover:text-red-800"
                  >
                    Remove
                  </button>
                </div>
              )}
              {couponError && (
                <p className="text-xs text-red-500 font-semibold mt-1.5">{couponError}</p>
              )}
            </div>

            {/* Calculations Card */}
            <div id="order-summary-card" className="bg-white rounded-2xl border border-dark-100 p-5 shadow-sm flex flex-col gap-4">
              <h3 className="text-sm font-bold text-dark-900 uppercase tracking-wider pb-3 border-b border-dark-100">
                Order Summary
              </h3>

              <div className="flex flex-col gap-2.5 text-sm text-dark-600">
                <div className="flex justify-between">
                  <span>Bag Subtotal</span>
                  <span className="font-semibold text-dark-900">₹{cartSubtotal.toLocaleString('en-IN')}</span>
                </div>

                {cartTotalOriginal !== cartSubtotal && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Retail Savings</span>
                    <span>-₹{(cartTotalOriginal - cartSubtotal).toLocaleString('en-IN')}</span>
                  </div>
                )}

                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Coupon Discount (10%)</span>
                    <span>-₹{couponDiscount.toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Shipping Fee</span>
                  <span className="font-semibold text-dark-900">
                    {shippingFee === 0 ? (
                      <span className="text-emerald-600">FREE</span>
                    ) : (
                      `₹${shippingFee}`
                    )}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>GST Tax (12%)</span>
                  <span className="font-semibold text-dark-900">₹{gstTax.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {shippingFee > 0 && (
                <div className="p-3 bg-primary-50 rounded-xl text-[11px] text-primary-700 font-semibold text-center border border-primary-100">
                  Add ₹{(999 - cartSubtotal).toLocaleString('en-IN')} more to get FREE SHIPPING!
                </div>
              )}

              <div className="border-t border-dark-100 pt-3 flex justify-between items-baseline">
                <span className="text-base font-bold text-dark-900">Grand Total</span>
                <span className="text-xl sm:text-2xl font-bold text-dark-950">
                  ₹{grandTotal.toLocaleString('en-IN')}
                </span>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full py-4 rounded-full bg-primary-600 hover:bg-primary-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all mt-4"
              >
                Proceed to Checkout
                <ArrowRight size={16} />
              </button>

              <div className="flex items-center justify-center gap-2 text-[11px] font-semibold text-dark-400 mt-2">
                <ShieldCheck size={14} className="text-emerald-500" />
                Secure Checkout Guarantee
              </div>
            </div>
          </div>

        </div>

        {/* ── Recommendations Row ────────────────────── */}
        {recommendations.length > 0 && (
          <div className="mt-16">
            <h2 className="font-display text-2xl font-bold text-dark-950 mb-6">
              You May Also Like
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {recommendations.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Mobile Sticky Checkout Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-dark-900 border-t border-dark-100 dark:border-dark-800 shadow-[0_-8px_30px_rgb(0,0,0,0.08)] md:hidden">
        {/* Strip 1: Selection summary */}
        <div className="bg-primary-50 dark:bg-primary-950/20 text-primary-600 dark:text-primary-400 text-[11px] font-bold px-4 py-2 flex items-center justify-between border-b border-primary-100/30 dark:border-primary-900/10">
          <span>{cart.length} style{cart.length > 1 ? 's' : ''} selected for order</span>
          <span className="text-[10px] opacity-80">Free Shipping!</span>
        </div>
        
        {/* Row 2: Price Details & Action */}
        <div className="p-4 flex items-center justify-between gap-4">
          <div className="flex flex-col">
            <span className="text-lg font-black text-dark-950 dark:text-white">
              ₹{grandTotal.toLocaleString('en-IN')}
            </span>
            <button 
              onClick={() => {
                const element = document.getElementById('order-summary-card');
                element?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-[10px] text-primary-600 dark:text-primary-400 font-bold hover:underline text-left"
            >
              View Price Details
            </button>
          </div>
          
          <button
            onClick={() => navigate('/checkout')}
            className="flex-1 max-w-[200px] py-3.5 rounded-xl bg-primary-600 text-white font-bold text-sm text-center shadow-lg shadow-primary-500/20 active:scale-95 transition-transform"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>

    </div>
  );
};

export default Cart;
