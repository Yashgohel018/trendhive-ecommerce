// src/pages/CheckoutSuccess.jsx
import { useLocation, useParams, Link } from 'react-router-dom';
import { CheckCircle, Calendar, MapPin, CreditCard, ChevronRight, PackageOpen } from 'lucide-react';

const CheckoutSuccess = () => {
  const { orderId } = useParams();
  const location = useLocation();

  // Retrieve passing state from router (fallback if empty)
  const orderDetails = location.state || {
    address: {
      fullName: 'Jane Doe',
      phone: '9876543210',
      addressLine1: '404 Web Dev Tower, Phase 2',
      addressLine2: 'Connaught Place',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110001',
      addressType: 'Work',
    },
    delivery: 'standard',
    payment: 'razorpay',
    total: 2685,
  };

  // Estimate delivery date
  const getEstimatedDate = () => {
    const daysToAdd = orderDetails.delivery === 'sameday' ? 0 : orderDetails.delivery === 'express' ? 2 : 4;
    const date = new Date();
    date.setDate(date.getDate() + daysToAdd);
    return date.toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-dark-50/20 py-16 flex items-center">
      <div className="max-w-2xl mx-auto px-4 w-full">
        
        <div className="bg-white rounded-3xl border border-dark-100 p-6 sm:p-10 shadow-xl text-center relative overflow-hidden">
          {/* Accent decoration top */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-400 to-teal-500" />

          {/* Icon */}
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto mb-6 border border-emerald-100 animate-scale-in">
            <CheckCircle size={32} strokeWidth={2} />
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-dark-950 mb-2">
            Order Confirmed!
          </h1>
          <p className="text-sm text-dark-500 mb-8 max-w-md mx-auto">
            Thank you for shopping with TrendHive! Your payment was verified and your order is being processed.
          </p>

          {/* Details Card */}
          <div className="bg-dark-50/70 border border-dark-100 rounded-2xl p-5 text-left mb-8 flex flex-col gap-4">
            
            <div className="flex justify-between items-center border-b border-dark-100 pb-3">
              <span className="text-xs font-bold text-dark-500 uppercase tracking-wide">Order Reference</span>
              <span className="text-sm font-bold text-primary-700">{orderId}</span>
            </div>

            {/* Estimated Date */}
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-white border border-dark-150 flex items-center justify-center flex-shrink-0">
                <Calendar size={15} className="text-dark-500" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-dark-400 uppercase tracking-wider">Estimated Delivery</p>
                <p className="text-sm font-semibold text-dark-900 mt-0.5">{getEstimatedDate()}</p>
              </div>
            </div>

            {/* Address */}
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-white border border-dark-150 flex items-center justify-center flex-shrink-0">
                <MapPin size={15} className="text-dark-500" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-dark-400 uppercase tracking-wider">Shipping To</p>
                <p className="text-xs text-dark-800 font-semibold mt-1">
                  {orderDetails.address.fullName} ({orderDetails.address.phone})
                </p>
                <p className="text-xs text-dark-500 mt-0.5 leading-relaxed">
                  {orderDetails.address.addressLine1}, {orderDetails.address.addressLine2 && `${orderDetails.address.addressLine2}, `}
                  {orderDetails.address.city}, {orderDetails.address.state} - {orderDetails.address.pincode}
                </p>
              </div>
            </div>

            {/* Payment & Amount */}
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-white border border-dark-150 flex items-center justify-center flex-shrink-0">
                <CreditCard size={15} className="text-dark-500" />
              </div>
              <div className="flex-1 flex justify-between items-baseline min-w-0">
                <div>
                  <p className="text-[11px] font-bold text-dark-400 uppercase tracking-wider">Paid Amount</p>
                  <p className="text-sm font-bold text-dark-900 mt-0.5">
                    ₹{orderDetails.total.toLocaleString('en-IN')}
                  </p>
                </div>
                <span className="text-xs text-dark-400 font-medium capitalize">
                  via {orderDetails.payment === 'cod' ? 'Cash on Delivery' : orderDetails.payment}
                </span>
              </div>
            </div>

          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/products"
              className="flex-1 py-3.5 rounded-full bg-dark-950 hover:bg-dark-800 text-white font-semibold text-sm flex items-center justify-center gap-1.5 transition-all shadow-md"
            >
              Continue Shopping
              <ChevronRight size={16} />
            </Link>
            <Link
              to="/account/orders"
              className="flex-1 py-3.5 rounded-full bg-white border-2 border-dark-950 text-dark-950 hover:bg-dark-50 font-semibold text-sm flex items-center justify-center gap-1.5 transition-all"
            >
              <PackageOpen size={16} />
              View My Orders
            </Link>
          </div>

        </div>

      </div>
    </div>
  );
};

export default CheckoutSuccess;
