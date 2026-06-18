// src/pages/Notifications.jsx
import { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { Bell, Check, Trash2, Package, Star, AlertCircle, Inbox } from 'lucide-react';
import { toast } from 'react-hot-toast';

const Notifications = () => {
  const {
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    clearAllNotifications
  } = useShop();

  const [activeFilter, setActiveFilter] = useState('all'); // all, unread, order, points

  // Filter logic
  const getFilteredNotifications = () => {
    switch (activeFilter) {
      case 'unread':
        return notifications.filter(n => !n.read);
      case 'order':
        return notifications.filter(n => n.type === 'order');
      case 'points':
        return notifications.filter(n => n.type === 'points');
      default:
        return notifications;
    }
  };

  const filtered = getFilteredNotifications();

  // Get count helpers
  const unreadCount = notifications.filter(n => !n.read).length;

  // Format date helper
  const formatTimeAgo = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
  };

  // Get icons by type
  const getIcon = (type, read) => {
    const iconSize = 18;
    const baseClass = "p-2.5 rounded-xl flex-shrink-0 border";

    switch (type) {
      case 'order':
        return (
          <div className={`${baseClass} ${read
              ? 'bg-blue-50 border-blue-100 text-blue-500'
              : 'bg-blue-100 border-blue-200 text-blue-600 shadow-sm'
            }`}>
            <Package size={iconSize} />
          </div>
        );
      case 'points':
        return (
          <div className={`${baseClass} ${read
              ? 'bg-amber-50 border-amber-100 text-amber-500'
              : 'bg-amber-100 border-amber-200 text-amber-600 shadow-sm'
            }`}>
            <Star size={iconSize} className="fill-current" />
          </div>
        );
      default:
        return (
          <div className={`${baseClass} ${read
              ? 'bg-dark-50 border-dark-100 text-dark-500'
              : 'bg-dark-100 border-dark-200 text-dark-700 shadow-sm'
            }`}>
            <Bell size={iconSize} />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-dark-50/30 py-10 font-sans">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header Title Grid */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-dark-950 flex items-center gap-2.5">
              <Bell size={26} className="text-dark-900" />
              Notifications
            </h1>
            <p className="text-dark-400 text-xs sm:text-sm mt-1 leading-normal">
              Stay updated with your orders, rewards status, and style bulletins. You have <span className="font-bold text-primary-600">{unreadCount} unread</span> alerts.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={markAllNotificationsAsRead}
                className="text-xs font-bold text-dark-600 hover:text-dark-900 bg-white hover:bg-dark-50 border border-dark-200 px-3.5 py-2 rounded-xl transition-all shadow-sm flex items-center gap-1.5"
              >
                <Check size={14} />
                Mark all as read
              </button>
            )}
            {notifications.length > 0 && (
              <button
                onClick={clearAllNotifications}
                className="text-xs font-bold text-red-600 hover:text-red-700 bg-white hover:bg-red-50 border border-red-100 px-3.5 py-2 rounded-xl transition-all shadow-sm flex items-center gap-1.5 whitespace-nowrap"
              >
                <Trash2 size={12} />
                Clear all
              </button>
            )}
          </div>
        </div>

        {/* Filter Selection Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1.5 scrollbar-hide border-b border-dark-100">
          <button
            onClick={() => setActiveFilter('all')}
            className={`pb-2.5 px-2 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 ${activeFilter === 'all'
                ? 'border-dark-950 text-dark-950 font-black'
                : 'border-transparent text-dark-400 hover:text-dark-750'
              }`}
          >
            All Alerts
            <span className="bg-dark-150 text-dark-600 text-[10px] font-extrabold px-1.5 py-0.5 rounded-full">
              {notifications.length}
            </span>
          </button>
          <button
            onClick={() => setActiveFilter('unread')}
            className={`pb-2.5 px-2 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 ${activeFilter === 'unread'
                ? 'border-dark-950 text-dark-950 font-black'
                : 'border-transparent text-dark-400 hover:text-dark-750'
              }`}
          >
            Unread
            {unreadCount > 0 && (
              <span className="bg-primary-500 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveFilter('order')}
            className={`pb-2.5 px-2 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 ${activeFilter === 'order'
                ? 'border-dark-950 text-dark-950 font-black'
                : 'border-transparent text-dark-400 hover:text-dark-750'
              }`}
          >
            Orders
          </button>
          <button
            onClick={() => setActiveFilter('points')}
            className={`pb-2.5 px-2 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 ${activeFilter === 'points'
                ? 'border-dark-950 text-dark-950 font-black'
                : 'border-transparent text-dark-400 hover:text-dark-750'
              }`}
          >
            Loyalty Program
          </button>
        </div>

        {/* Notifications List Screen */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 border border-dark-100 text-center shadow-sm py-16">
            <Inbox size={42} className="text-dark-300 mx-auto mb-4" strokeWidth={1.5} />
            <h3 className="font-display text-lg font-bold text-dark-900 mb-1">No Alerts Found</h3>
            <p className="text-xs text-dark-400 max-w-xs mx-auto">
              There are no notifications matching your current filter. You're completely up to date!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => (
              <div
                key={item.id}
                onClick={() => !item.read && markNotificationAsRead(item.id)}
                className={`p-4 sm:p-5 rounded-2xl border bg-white flex items-start gap-4 transition-all ${item.read
                    ? 'border-dark-100 opacity-75 hover:opacity-100'
                    : 'border-primary-100 bg-gradient-to-r from-primary-50/5 to-transparent hover:border-primary-200 cursor-pointer shadow-sm'
                  }`}
              >
                {/* Custom Highlight icon */}
                {getIcon(item.type, item.read)}

                {/* Text Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h4 className={`text-xs sm:text-sm truncate ${item.read ? 'font-semibold text-dark-800' : 'font-bold text-dark-950'
                      }`}>
                      {item.title}
                    </h4>
                    <span className="text-[10px] text-dark-400 whitespace-nowrap">
                      {formatTimeAgo(item.date)}
                    </span>
                  </div>
                  <p className="text-xs text-dark-500 leading-normal select-none">
                    {item.message}
                  </p>
                </div>

                {/* Unread indicator dot */}
                {!item.read && (
                  <span className="w-2.5 h-2.5 rounded-full bg-primary-500 flex-shrink-0 self-center" />
                )}
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default Notifications;
