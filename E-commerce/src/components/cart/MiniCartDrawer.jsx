import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, ShoppingBag, Trash2, Plus, Minus, ArrowRight, ShieldCheck } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { toast } from 'react-hot-toast';

const MiniCartDrawer = ({ isOpen, onClose }) => {
  const { cart, cartCount, updateCartQuantity, removeFromCart, cartSubtotal, coupons, setAppliedCoupon, appliedCoupon } = useShop();
  const [couponCode, setCouponCode] = useState('');
  const navigate = useNavigate();

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = cartSubtotal;
  const FREE_SHIPPING_THRESHOLD = 999;
  const isFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  const shortAmount = FREE_SHIPPING_THRESHOLD - subtotal;
  const progressPercent = Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100);

  const matchedCoupon = (coupons || []).find(c => c.code === appliedCoupon && c.isActive);
  const couponDiscount = matchedCoupon
    ? matchedCoupon.type === 'PERCENTAGE'
      ? Math.round(subtotal * (matchedCoupon.discountValue / 100))
      : Math.min(matchedCoupon.discountValue, subtotal)
    : 0;

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase();
    if (!code) return;

    const matched = (coupons || []).find(c => c.code.toUpperCase() === code);

    if (!matched) {
      toast.error('Invalid coupon code.');
      return;
    }
    if (!matched.isActive) {
      toast.error('This coupon is currently disabled.');
      return;
    }
    if (matched.minOrderAmount > 0 && subtotal < matched.minOrderAmount) {
      toast.error(`Minimum order ₹${matched.minOrderAmount} required.`);
      return;
    }

    setAppliedCoupon(matched.code);
    setCouponCode('');
    const discStr = matched.type === 'PERCENTAGE'
      ? `${matched.discountValue}% off`
      : `₹${matched.discountValue} flat off`;
    toast.success(`Coupon "${matched.code}" applied! ${discStr}.`);
  };

  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-dark-950/60 backdrop-blur-sm transition-opacity duration-300 animate-fade-in"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="relative w-full max-w-md h-full bg-white dark:bg-dark-900 shadow-2xl flex flex-col z-10 animate-slide-left border-l border-dark-100 dark:border-dark-800">
        
        {/* Header */}
        <div className="p-5 border-b border-dark-100 dark:border-dark-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag size={20} className="text-primary-600" />
            <h3 className="font-display font-bold text-lg text-dark-950 dark:text-white">Your Cart</h3>
            <span className="bg-primary-50 dark:bg-primary-950/30 text-primary-600 text-xs font-bold px-2.5 py-0.5 rounded-full">
              {cartCount} {cartCount === 1 ? 'item' : 'items'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-dark-50 dark:hover:bg-dark-800 text-dark-400 hover:text-dark-700 transition-colors"
            aria-label="Close cart drawer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {cartCount > 0 && (
          <div className="px-5 py-4 bg-dark-50/50 dark:bg-dark-950/20 border-b border-dark-100 dark:border-dark-800">
            <div className="flex items-center justify-between text-xs font-semibold text-dark-700 dark:text-dark-300 mb-2">
              {isFreeShipping ? (
                <span className="text-emerald-600 dark:text-emerald-500 flex items-center gap-1">
                  🎉 Congratulations! You qualify for <strong>FREE Shipping</strong>.
                </span>
              ) : (
                <span>
                  Add <strong className="text-dark-950 dark:text-white">₹{shortAmount.toLocaleString('en-IN')}</strong> more for <strong>FREE Shipping</strong>!
                </span>
              )}
            </div>
            <div className="w-full h-1.5 bg-dark-100 dark:bg-dark-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isFreeShipping ? 'bg-emerald-500' : 'bg-primary-500'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-5 scrollbar-hide flex flex-col gap-4">
          {cart.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 select-none">
              <div className="w-16 h-16 rounded-full bg-dark-50 dark:bg-dark-850 flex items-center justify-center mb-4">
                <ShoppingBag size={28} className="text-dark-300" strokeWidth={1.5} />
              </div>
              <h4 className="font-bold text-dark-900 dark:text-white text-base">Your cart is empty</h4>
              <p className="text-xs text-dark-400 mt-1 max-w-[240px] leading-relaxed">
                Browse our collections and add products to start shopping.
              </p>
              <button
                onClick={() => { onClose(); navigate('/products'); }}
                className="mt-5 btn-primary text-xs"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.key}
                className="flex items-start gap-4 p-3 rounded-2xl border border-dark-100 dark:border-dark-800 bg-white dark:bg-dark-850 shadow-sm"
              >
                {/* Image */}
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-16 h-20 rounded-xl object-cover border border-dark-100 dark:border-dark-800 flex-shrink-0"
                />

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <span className="text-[9px] font-bold text-dark-400 uppercase tracking-widest">{item.brand}</span>
                  <h4 className="text-xs font-bold text-dark-800 dark:text-dark-200 truncate leading-snug">{item.name}</h4>
                  
                  {/* Selected Attributes */}
                  <div className="flex items-center gap-2.5 mt-1">
                    <span className="text-[10px] text-dark-500 font-medium">Size: <span className="font-semibold text-dark-800 dark:text-dark-300">{item.size}</span></span>
                    <span className="w-1 h-1 rounded-full bg-dark-200 dark:bg-dark-700" />
                    <span className="inline-flex items-center gap-1 text-[10px] text-dark-500 font-medium">
                      Color:
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-dark-200 dark:border-dark-700"
                        style={{ backgroundColor: item.color }}
                      />
                    </span>
                  </div>

                  {/* Quantity Actions */}
                  <div className="flex items-center justify-between mt-2.5">
                    <div className="inline-flex items-center border border-dark-200 dark:border-dark-750 rounded-lg bg-dark-50 dark:bg-dark-800 p-0.5">
                      <button
                        onClick={() => updateCartQuantity(item.key, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="w-6 h-6 flex items-center justify-center text-dark-500 hover:text-dark-700 disabled:opacity-40 transition-colors"
                      >
                        <Minus size={10} />
                      </button>
                      <span className="w-6 text-center text-[11px] font-semibold text-dark-800 dark:text-dark-200">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item.key, item.quantity + 1)}
                        className="w-6 h-6 flex items-center justify-center text-dark-500 hover:text-dark-700 transition-colors"
                      >
                        <Plus size={10} />
                      </button>
                    </div>

                    <span className="text-xs font-black text-dark-900 dark:text-white">
                      ₹{(item.salePrice * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Delete button */}
                <button
                  onClick={() => removeFromCart(item.key)}
                  className="text-dark-400 hover:text-red-500 p-1 rounded-lg hover:bg-dark-50 dark:hover:bg-dark-800 transition-colors self-start"
                  aria-label="Remove item"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer actions */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-dark-100 dark:border-dark-800 bg-dark-50/30 dark:bg-dark-950/20 flex flex-col gap-4">
            
            {/* Coupon Code Inline Selector */}
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <input
                type="text"
                placeholder="Apply promo code..."
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                className="flex-1 px-3 py-2 text-xs rounded-xl border border-dark-200 dark:border-dark-850 bg-white dark:bg-dark-900 text-dark-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-dark-950 dark:bg-white text-white dark:text-dark-950 text-xs font-bold rounded-xl hover:bg-dark-850 dark:hover:bg-dark-50 transition-colors"
              >
                Apply
              </button>
            </form>
            {matchedCoupon && (
              <div className="flex items-center justify-between text-xs px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 rounded-lg">
                <span>Code Applied: <strong>{matchedCoupon.code}</strong> (-{matchedCoupon.discountValue}%)</span>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedCoupon('');
                    toast.success('Coupon removed.');
                  }}
                  className="text-[10px] font-bold text-red-600 dark:text-red-400 hover:underline bg-transparent border-none cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}

            {/* Price breakdown */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs text-dark-500 dark:text-dark-400 font-medium">
                <span>Subtotal</span>
                <span className="text-dark-700 dark:text-dark-300">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {matchedCoupon && (
                <div className="flex justify-between text-xs text-emerald-600 dark:text-emerald-500 font-medium">
                  <span>Coupon Discount</span>
                  <span>-₹{couponDiscount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-xs text-dark-500 dark:text-dark-400 font-medium">
                <span>Shipping</span>
                <span className="text-dark-700 dark:text-dark-300">
                  {isFreeShipping ? 'FREE' : '₹99'}
                </span>
              </div>
              <div className="border-t border-dark-100 dark:border-dark-800 my-1" />
              <div className="flex justify-between text-sm font-black text-dark-950 dark:text-white">
                <span>Total Amount</span>
                <span>
                  ₹{Math.round(
                    subtotal - couponDiscount + (isFreeShipping ? 0 : 99)
                  ).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col gap-2">
              <Link
                to="/checkout"
                onClick={onClose}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-primary-600 to-primary-800 text-white font-bold text-center text-xs tracking-wider uppercase shadow-lg shadow-primary-600/15 hover:opacity-95 hover:shadow-xl transition-all flex items-center justify-center gap-1.5 group"
              >
                Proceed to Checkout
                <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                to="/cart"
                onClick={onClose}
                className="w-full py-2.5 rounded-2xl border border-dark-200 dark:border-dark-800 text-dark-700 dark:text-dark-300 font-bold text-center text-xs hover:bg-dark-50 dark:hover:bg-dark-800 transition-colors"
              >
                View Detailed Cart
              </Link>
            </div>
            
            {/* Trust badge */}
            <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-dark-400 dark:text-dark-500 uppercase tracking-widest mt-1">
              <ShieldCheck size={12} className="text-emerald-500" />
              Secure Checkout · 100% Satisfaction
            </div>

          </div>
        )}

      </div>
    </div>
  );
};

export default MiniCartDrawer;
