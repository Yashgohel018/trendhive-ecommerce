// src/pages/static/TrackOrder.jsx
import { useState } from 'react';
import { Search, Package, Truck, CheckCircle2, Clock, MapPin, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useShop } from '../../context/ShopContext';
import usePageMeta from '../../hooks/usePageMeta';

const statusSteps = ['PROCESSING', 'PAYMENT_CONFIRMED', 'SHIPPED', 'DELIVERED'];

const statusConfig = {
  PROCESSING:        { label: 'Processing',        color: 'text-blue-600',   bg: 'bg-blue-100',  icon: Clock },
  PAYMENT_CONFIRMED: { label: 'Payment Confirmed', color: 'text-slate-600', bg: 'bg-slate-100',icon: CheckCircle2 },
  SHIPPED:           { label: 'Shipped',            color: 'text-amber-600',  bg: 'bg-amber-100', icon: Truck },
  DELIVERED:         { label: 'Delivered',          color: 'text-green-600',  bg: 'bg-green-100', icon: CheckCircle2 },
  CANCELLED:         { label: 'Cancelled',          color: 'text-red-600',    bg: 'bg-red-100',   icon: AlertCircle },
  RETURN_REQUESTED:  { label: 'Return Requested',   color: 'text-orange-600', bg: 'bg-orange-100',icon: Package },
  RETURN_APPROVED:   { label: 'Return Approved',    color: 'text-teal-600',   bg: 'bg-teal-100',  icon: CheckCircle2 },
};

const TrackOrder = () => {
  usePageMeta('Track Order', 'Track your TrendHive order in real time. Enter your Order ID to see current status.');
  const { orders, currentUser } = useShop();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const id = query.trim().toUpperCase();
    if (!id) return;
    const found = orders.find(o => o.orderId.toUpperCase() === id);
    if (found) {
      setResult(found);
      setError('');
    } else {
      setResult(null);
      setError('No order found with this ID. Please check and try again.');
    }
  };

  const cfg = result ? (statusConfig[result.status] || statusConfig['PROCESSING']) : null;
  const activeStep = result ? statusSteps.indexOf(result.status) : -1;

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-br from-dark-950 to-primary-950 py-16 px-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-primary-500/20 flex items-center justify-center mx-auto mb-4">
          <Package size={30} className="text-primary-400" strokeWidth={1.5} />
        </div>
        <h1 className="font-display text-4xl font-bold text-white mb-4">Track Your Order</h1>
        <p className="text-dark-300 mb-8">Enter your Order ID to get real-time status updates.</p>

        <form onSubmit={handleSearch} className="flex gap-2 max-w-md mx-auto">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="e.g. TH-2026-84321"
              className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white/10 border border-white/15 text-white placeholder-dark-400 focus:outline-none focus:border-primary-500 text-sm uppercase font-mono tracking-wider"
            />
          </div>
          <button type="submit" className="px-6 py-3.5 rounded-2xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold transition-colors flex-shrink-0">
            Track
          </button>
        </form>
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        {error && (
          <div className="flex gap-3 p-4 bg-red-50 border border-red-100 rounded-xl mb-8 animate-fade-in">
            <AlertCircle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-red-700 text-sm font-medium">{error}</p>
          </div>
        )}

        {result && cfg && (
          <div className="animate-fade-in space-y-6">
            {/* Order summary card */}
            <div className="card p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-dark-400 mb-1">Order ID</p>
                  <p className="font-mono font-bold text-dark-950 text-lg">{result.orderId}</p>
                </div>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${cfg.bg} ${cfg.color}`}>
                  <cfg.icon size={12} strokeWidth={2.5} />
                  {cfg.label}
                </span>
              </div>

              <div className="grid sm:grid-cols-3 gap-4 text-sm border-t border-dark-100 pt-4">
                <div>
                  <p className="text-dark-400 text-xs mb-1">Order Date</p>
                  <p className="font-semibold text-dark-800">{new Date(result.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
                <div>
                  <p className="text-dark-400 text-xs mb-1">Amount</p>
                  <p className="font-semibold text-dark-800">₹{result.total?.toLocaleString('en-IN')}</p>
                </div>
                <div>
                  <p className="text-dark-400 text-xs mb-1">Items</p>
                  <p className="font-semibold text-dark-800">{result.items?.length || 1} item{(result.items?.length || 1) > 1 ? 's' : ''}</p>
                </div>
              </div>

              {result.trackingDetails && (
                <div className="mt-4 p-3 bg-amber-50 border border-amber-100 rounded-xl flex items-center gap-2">
                  <Truck size={15} className="text-amber-600 flex-shrink-0" />
                  <p className="text-sm text-amber-800"><strong>Tracking ID:</strong> {result.trackingDetails}</p>
                </div>
              )}
            </div>

            {/* Progress tracker */}
            {!['CANCELLED','RETURN_REQUESTED','RETURN_APPROVED'].includes(result.status) && (
              <div className="card p-6">
                <h3 className="font-bold text-dark-900 mb-6">Delivery Progress</h3>
                <div className="relative">
                  <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-dark-100" />
                  <div
                    className="absolute left-4 top-4 w-0.5 bg-primary-500 transition-all duration-500"
                    style={{ height: activeStep >= 0 ? `${(activeStep / (statusSteps.length - 1)) * 100}%` : '0%' }}
                  />
                  <div className="space-y-6 relative">
                    {statusSteps.map((step, i) => {
                      const sCfg = statusConfig[step];
                      const done = i <= activeStep;
                      return (
                        <div key={step} className="flex items-center gap-4 pl-1">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center z-10 flex-shrink-0 transition-all ${done ? 'bg-primary-600' : 'bg-dark-100'}`}>
                            <sCfg.icon size={14} className={done ? 'text-white' : 'text-dark-400'} strokeWidth={2} />
                          </div>
                          <div>
                            <p className={`text-sm font-semibold ${done ? 'text-dark-900' : 'text-dark-400'}`}>{sCfg.label}</p>
                            {i === activeStep && (
                              <p className="text-xs text-primary-600 font-medium mt-0.5">Current status</p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Delivery address */}
            {result.address && (
              <div className="card p-5">
                <div className="flex items-center gap-2 mb-3 text-dark-700 font-semibold text-sm">
                  <MapPin size={15} className="text-primary-500" />
                  Delivery Address
                </div>
                <p className="text-sm text-dark-600">
                  {result.address.fullName}<br />
                  {result.address.addressLine1}, {result.address.addressLine2 && `${result.address.addressLine2}, `}
                  {result.address.city}, {result.address.state} — {result.address.pincode}
                </p>
              </div>
            )}

            {currentUser && (
              <div className="text-center">
                <Link to={`/account/orders/${result.orderId}`} className="btn-primary inline-flex items-center gap-2 text-sm">
                  View Full Order Details
                </Link>
              </div>
            )}
          </div>
        )}

        {/* No search yet */}
        {!result && !error && (
          <div className="text-center py-10">
            <div className="w-20 h-20 rounded-full bg-dark-100 flex items-center justify-center mx-auto mb-5">
              <Package size={36} className="text-dark-300" strokeWidth={1.5} />
            </div>
            <p className="font-semibold text-dark-700 mb-1">Enter your Order ID above</p>
            <p className="text-sm text-dark-400">You can find your Order ID in the confirmation notification or your order history.</p>
            {currentUser && (
              <Link to="/account/orders" className="mt-5 inline-flex items-center gap-1 text-primary-600 text-sm font-semibold hover:underline">
                View My Orders →
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackOrder;
