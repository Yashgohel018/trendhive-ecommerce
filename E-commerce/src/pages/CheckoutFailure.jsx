// src/pages/CheckoutFailure.jsx
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, RefreshCw } from 'lucide-react';

const CheckoutFailure = () => {
  return (
    <div className="min-h-screen bg-dark-50/20 py-16 flex items-center">
      <div className="max-w-md mx-auto px-4 w-full">
        
        <div className="bg-white rounded-3xl border border-dark-100 p-6 sm:p-8 shadow-xl text-center relative overflow-hidden">
          {/* Accent decoration top */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-500 to-rose-600" />

          {/* Icon */}
          <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-6 border border-rose-100 animate-scale-in">
            <AlertTriangle size={32} strokeWidth={2} />
          </div>

          <h1 className="font-display text-2xl font-bold text-dark-950 mb-2">
            Payment Failed
          </h1>
          <p className="text-sm text-dark-500 mb-6">
            Unfortunately, your transaction could not be processed. This can occur due to bank network decline, timeout, or cancellation.
          </p>

          {/* Info Assurance */}
          <div className="p-4 bg-dark-50 rounded-2xl border border-dark-100 text-xs text-dark-600 leading-normal mb-8 text-left">
            <p className="font-bold text-dark-800 mb-1">Your items are safe!</p>
            No funds were deducted, and all items remain preserved in your shopping cart. You can retry checkout when ready.
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col gap-3">
            <Link
              to="/checkout"
              className="w-full py-3.5 rounded-full bg-dark-950 hover:bg-dark-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-md"
            >
              <RefreshCw size={14} />
              Retry Checkout
            </Link>
            
            <Link
              to="/cart"
              className="w-full py-3.5 rounded-full bg-white border-2 border-dark-950 text-dark-950 hover:bg-dark-50 font-semibold text-sm flex items-center justify-center gap-1.5 transition-all"
            >
              <ArrowLeft size={14} />
              Return to Cart
            </Link>
          </div>

        </div>

      </div>
    </div>
  );
};

export default CheckoutFailure;
