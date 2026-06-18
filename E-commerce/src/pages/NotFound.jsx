// src/pages/NotFound.jsx
import { Link, useLocation } from 'react-router-dom';
import { Home, Search, ArrowLeft, Package } from 'lucide-react';
import usePageMeta from '../hooks/usePageMeta';

const quickLinks = [
  { to: '/products',          label: 'All Products'    },
  { to: '/category/men',      label: "Men's Fashion"   },
  { to: '/category/women',    label: "Women's Fashion" },
  { to: '/products?new=true', label: 'New Arrivals'    },
  { to: '/account/orders',    label: 'My Orders'       },
];

const NotFound = () => {
  const { pathname } = useLocation();
  usePageMeta('404 — Page Not Found', 'The page you were looking for doesn\'t exist on TrendHive.');

  return (
    <div className="min-h-[90vh] flex flex-col items-center justify-center px-4 py-20 relative overflow-hidden">

      {/* Decorative blobs */}
      <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full bg-primary-500/5 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-[400px] h-[400px] rounded-full bg-neutral-500/5 blur-3xl pointer-events-none" />

      <div className="relative z-10 text-center max-w-lg mx-auto">

        {/* 404 number */}
        <div className="relative mb-8 inline-block">
          <span className="not-found-gradient-text font-display text-[9rem] sm:text-[12rem] font-black leading-none select-none">
            404
          </span>
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <Package
              size={64}
              className="text-primary-200 opacity-20 dark:opacity-10"
              strokeWidth={1}
            />
          </div>
        </div>

        {/* Message */}
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-dark-900 mb-3">
          Oops! Page Not Found
        </h1>
        <p className="text-dark-500 text-base leading-relaxed mb-2">
          The page{' '}
          <code className="px-1.5 py-0.5 rounded-md bg-dark-100 text-dark-700 text-sm font-mono">
            {pathname}
          </code>{' '}
          doesn't exist.
        </p>
        <p className="text-dark-400 text-sm mb-10">
          It might have been moved, deleted, or you may have mistyped the URL.
        </p>

        {/* Primary actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-all duration-200 shadow-lg shadow-primary-600/25 hover:-translate-y-0.5"
          >
            <Home size={16} strokeWidth={2} />
            Back to Home
          </Link>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-dark-200 text-dark-700 text-sm font-semibold hover:border-primary-400 hover:text-primary-600 transition-all duration-200"
          >
            <Search size={16} strokeWidth={2} />
            Browse Products
          </Link>
        </div>

        {/* Quick links */}
        <div className="text-left">
          <p className="text-xs font-bold uppercase tracking-widest text-dark-400 mb-4 text-center">
            Quick Links
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {quickLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className="flex items-center gap-2 px-4 py-3 rounded-xl border border-dark-100 text-dark-600 text-sm font-medium hover:border-primary-300 hover:text-primary-600 hover:bg-primary-50 transition-all duration-150 group"
              >
                <ArrowLeft
                  size={13}
                  strokeWidth={2.5}
                  className="text-dark-300 group-hover:text-primary-500 rotate-180 transition-transform group-hover:translate-x-0.5"
                />
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
