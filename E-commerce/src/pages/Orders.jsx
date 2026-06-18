// src/pages/Orders.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { Package, Calendar, MapPin, ArrowRight, ClipboardList, Filter } from 'lucide-react';

const Orders = () => {
  const { orders, currentUser } = useShop();
  const [activeTab, setActiveTab] = useState('ALL'); // 'ALL' | 'PROCESSING' | 'DELIVERED' | 'CANCELLED'

  // Filter orders by current user's email
  const userOrders = orders.filter((o) => o.userEmail === currentUser?.email);

  // Filter based on selected tab status groups
  const filteredOrders = userOrders.filter((order) => {
    if (activeTab === 'ALL') return true;
    if (activeTab === 'PROCESSING') {
      return ['PENDING', 'PAYMENT_CONFIRMED', 'PROCESSING', 'SHIPPED'].includes(order.status);
    }
    if (activeTab === 'DELIVERED') return order.status === 'DELIVERED';
    if (activeTab === 'CANCELLED') return order.status === 'CANCELLED' || order.status === 'RETURN_REQUESTED';
    return true;
  });

  const getStatusStyle = (status) => {
    switch (status) {
      case 'DELIVERED':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'CANCELLED':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'RETURN_REQUESTED':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'PROCESSING':
      case 'PAYMENT_CONFIRMED':
        return 'bg-neutral-100 text-neutral-800 border-neutral-200';
      case 'SHIPPED':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      default:
        return 'bg-dark-50 text-dark-600 border-dark-200';
    }
  };

  const formatStatusText = (status) => {
    if (status === 'PAYMENT_CONFIRMED') return 'PAYMENT CONFIRMED';
    if (status === 'RETURN_REQUESTED') return 'RETURN REQUESTED';
    return status;
  };

  // If user is guest
  if (!currentUser) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white border border-dark-100 rounded-3xl p-8 text-center shadow-xl">
          <div className="w-16 h-16 rounded-2xl bg-neutral-50 text-neutral-800 flex items-center justify-center mx-auto mb-5 border border-neutral-200">
            <ClipboardList size={28} />
          </div>
          <h2 className="font-display text-xl font-bold text-dark-950 mb-2">
            View Your Orders
          </h2>
          <p className="text-sm text-dark-500 mb-6 leading-relaxed">
            Please sign in to view your orders, track shipments, and request exchanges or returns.
          </p>
          <Link
            to="/login"
            state={{ from: '/account/orders' }}
            className="w-full py-3.5 bg-dark-950 hover:bg-dark-800 text-white rounded-xl text-sm font-bold tracking-wider uppercase transition-colors flex items-center justify-center gap-2"
          >
            Sign In to TrendHive
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-50/30 py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Title */}
        <div className="mb-8">
          <h1 className="font-display text-2xl sm:text-3xl font-black text-dark-950 tracking-tight">
            My Orders
          </h1>
          <p className="text-sm text-dark-500 mt-1">
            Track, manage, or return your TrendHive purchases.
          </p>
        </div>

        {/* Tab Filters */}
        <div className="flex border-b border-dark-150 mb-6 overflow-x-auto scrollbar-hide select-none">
          {[
            { id: 'ALL', label: 'All Orders' },
            { id: 'PROCESSING', label: 'Processing' },
            { id: 'DELIVERED', label: 'Delivered' },
            { id: 'CANCELLED', label: 'Cancelled & Returns' },
          ].map((tab) => {
            const count = userOrders.filter((order) => {
              if (tab.id === 'ALL') return true;
              if (tab.id === 'PROCESSING') {
                return ['PENDING', 'PAYMENT_CONFIRMED', 'PROCESSING', 'SHIPPED'].includes(order.status);
              }
              if (tab.id === 'DELIVERED') return order.status === 'DELIVERED';
              if (tab.id === 'CANCELLED') return order.status === 'CANCELLED' || order.status === 'RETURN_REQUESTED';
              return true;
            }).length;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-3.5 px-4 text-xs font-bold uppercase tracking-wider border-b-2 flex items-center gap-2 transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-dark-500 hover:text-dark-900'
                }`}
              >
                {tab.label}
                <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                  activeTab === tab.id ? 'bg-primary-50 text-primary-700' : 'bg-dark-100 text-dark-500'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Orders List Container */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white border border-dark-100 rounded-3xl p-12 text-center shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-dark-50 text-dark-300 flex items-center justify-center mx-auto mb-4">
              <Package size={28} />
            </div>
            <h3 className="text-base font-bold text-dark-800 mb-1">No orders found</h3>
            <p className="text-xs text-dark-400 max-w-xs mx-auto mb-6 leading-relaxed">
              Looks like there are no orders matching this filter. Start shopping to place your first order!
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-sm"
            >
              Browse Catalog
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => (
              <div 
                key={order.orderId}
                className="bg-white border border-dark-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300"
              >
                {/* Order Top Meta */}
                <div className="bg-dark-50/50 px-6 py-4.5 border-b border-dark-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3.5">
                  <div className="grid grid-cols-2 sm:flex sm:items-center gap-4 text-xs text-dark-500 font-medium">
                    <div>
                      <span className="block text-[10px] uppercase font-bold tracking-wider text-dark-400">Order ID</span>
                      <span className="text-dark-900 font-extrabold">{order.orderId}</span>
                    </div>
                    <div className="sm:border-l border-dark-200 sm:pl-4">
                      <span className="block text-[10px] uppercase font-bold tracking-wider text-dark-400">Date Placed</span>
                      <span className="text-dark-900 font-semibold">
                        {new Date(order.date).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <div className="sm:border-l border-dark-200 sm:pl-4 col-span-2">
                      <span className="block text-[10px] uppercase font-bold tracking-wider text-dark-400">Total Amount</span>
                      <span className="text-dark-900 font-bold">₹{order.total.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold border uppercase tracking-wider ${getStatusStyle(order.status)}`}>
                    {formatStatusText(order.status)}
                  </span>
                </div>

                {/* Items Preview Grid */}
                <div className="p-6">
                  <div className="flex flex-col gap-4">
                    {order.items.map((item, index) => (
                      <div key={index} className="flex gap-4 items-center justify-between">
                        <div className="flex gap-3.5 items-center min-w-0">
                          <img 
                            src={item.image} 
                            alt={item.name} 
                            className="w-12 h-16 object-cover bg-dark-50 border border-dark-100 rounded-xl flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <h4 className="text-sm font-semibold text-dark-900 leading-snug truncate">
                              {item.name}
                            </h4>
                            <p className="text-[11px] text-dark-400 mt-1">
                              Qty: {item.quantity} · Size: {item.size} · Color: <span className="inline-block w-2.5 h-2.5 rounded-full border border-dark-200 align-middle mb-0.5" style={{ backgroundColor: item.color }} />
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Action buttons */}
                  <div className="flex justify-end items-center gap-2.5 border-t border-dark-100/60 mt-6 pt-5">
                    <Link
                      to={`/account/orders/${order.orderId}`}
                      className="px-5 py-2.5 bg-dark-950 hover:bg-dark-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-sm flex items-center gap-1.5"
                    >
                      View Details
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default Orders;
