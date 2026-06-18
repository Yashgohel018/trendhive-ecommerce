// src/components/layout/Header.jsx
import { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search, ShoppingBag, Heart, User, Menu, X,
  ChevronDown, Bell, LogIn, LogOut, Package, Moon, Sun
} from 'lucide-react';

import { useShop } from '../../context/ShopContext';
import { useTheme } from '../../context/ThemeContext';
import MiniCartDrawer from '../cart/MiniCartDrawer';

const navLinks = [
  { label: 'Men', href: '/category/men' },
  { label: 'Women', href: '/category/women' },
  { label: 'Kids', href: '/category/kids' },
  { label: 'Footwear', href: '/category/footwear' },
  { label: 'Accessories', href: '/category/accessories' },
  { label: 'Brands', href: '/brands' },
  {
    label: 'Sale',
    href: '/products?discount=20',
    highlight: true,
  },
];

const Header = () => {
  const { cartCount, wishlistCount, currentUser, logout, notifications, announcements = [], productsList = [] } = useShop();
  const { isDark, toggleTheme } = useTheme();
  const unreadNotificationsCount = notifications ? notifications.filter(n => !n.read).length : 0;
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [menuFading, setMenuFading] = useState(false); // fade-out state
  const searchInputRef = useRef(null);
  const userMenuRef = useRef(null);   // for click-outside detection
  const scrollTimerRef = useRef(null);   // delayed fade-out timer
  const navigate = useNavigate();
  const location = useLocation();

  // Track 1: Autocomplete & Search History States
  const [recentSearches, setRecentSearches] = useState(() => {
    const saved = localStorage.getItem('trendhive_recent_searches');
    return saved ? JSON.parse(saved) : [];
  });

  const saveSearchQuery = (query) => {
    const q = query.trim();
    if (!q) return;
    setRecentSearches((prev) => {
      const filtered = prev.filter((s) => s.toLowerCase() !== q.toLowerCase());
      const updated = [q, ...filtered].slice(0, 5);
      localStorage.setItem('trendhive_recent_searches', JSON.stringify(updated));
      return updated;
    });
  };

  const removeRecentSearch = (e, query) => {
    e.stopPropagation();
    setRecentSearches((prev) => {
      const updated = prev.filter((s) => s !== query);
      localStorage.setItem('trendhive_recent_searches', JSON.stringify(updated));
      return updated;
    });
  };

  const handleSearchSubmit = (e, qVal) => {
    if (e) e.preventDefault();
    const query = qVal || searchQuery;
    if (query.trim()) {
      saveSearchQuery(query);
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const searchSuggestions = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return (productsList || [])
      .filter((p) =>
        p.name?.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q)
      )
      .slice(0, 4);
  }, [searchQuery, productsList]);

  const trendingSearches = ['Oxford Shirt', 'Midi Dress', 'Running Sneakers', 'Hoodie', 'Blazer', 'Denim Jacket'];

  // Track 9: Time-Scheduled Announcement Banners filtering
  const activeAnnouncements = useMemo(() => {
    const now = new Date();
    return (announcements || []).filter((a) => {
      if (!a.isActive) return false;
      if (a.startDate) {
        const start = new Date(a.startDate);
        if (now < start) return false;
      }
      if (a.endDate) {
        const end = new Date(a.endDate);
        if (now > end) return false;
      }
      return true;
    });
  }, [announcements]);

  const announcementTexts = useMemo(() => {
    return activeAnnouncements.map(a => a.text);
  }, [activeAnnouncements]);

  // Track 2: Cart Drawer States
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const prevCartCount = useRef(cartCount);

  useEffect(() => {
    if (cartCount > prevCartCount.current) {
      setCartDrawerOpen(true);
    }
    prevCartCount.current = cartCount;
  }, [cartCount]);

  // Shrink header on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Focus search on open
  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  // Close user-menu when clicking outside of it OR with a delayed fade on scroll
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        // Instant close on outside click
        setMenuFading(false);
        setUserMenuOpen(false);
      }
    };

    const startFadeClose = () => {
      // Clear any existing pending timer
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
      // After 1 second of scrolling, begin opacity fade-out
      scrollTimerRef.current = setTimeout(() => {
        setMenuFading(true);          // triggers CSS opacity → 0
        // After the 400ms CSS transition, fully unmount the dropdown
        setTimeout(() => {
          setUserMenuOpen(false);
          setMenuFading(false);
        }, 400);
      }, 0);
    };

    if (userMenuOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      window.addEventListener('scroll', startFadeClose, { passive: true });
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('scroll', startFadeClose);
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    };
  }, [userMenuOpen]);

  // Listen for Escape to close search, and Ctrl/Cmd + K to open search
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Esc') {
        setSearchOpen(false);
        setUserMenuOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    handleSearchSubmit(e);
  };

  const isCheckoutFlow = ['/cart', '/checkout'].includes(location.pathname);

  if (isCheckoutFlow) {
    const isCart = location.pathname === '/cart';
    const isCheckout = location.pathname === '/checkout';

    return (
      <header className="sticky top-0 z-50 bg-white/95 dark:bg-dark-900/95 backdrop-blur-sm border-b border-dark-100 dark:border-dark-800 py-3 sm:py-4 transition-all duration-300 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Desktop Checkout Header */}
          <div className="hidden md:flex items-center justify-between gap-4">
            {/* Logo */}
            <Link to="/" className="flex-shrink-0 group">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-black to-neutral-800 flex items-center justify-center shadow-sm group-hover:shadow-primary-200 group-hover:shadow-md transition-shadow">
                  <ShoppingBag size={16} strokeWidth={2} className="text-white" />
                </div>
                <span className="font-display font-bold text-xl text-dark-950 dark:text-white tracking-tight">
                  Trend<span className="text-primary-600">Hive</span>
                </span>
              </div>
            </Link>

            {/* Stepper (Steps: Bag -> Address -> Payment) */}
            <div className="flex items-center gap-2 sm:gap-4 text-[10px] sm:text-xs font-bold tracking-widest uppercase select-none">
              <span className={isCart
                ? 'text-primary-600 dark:text-primary-400 border-b-2 border-primary-500 pb-0.5'
                : 'text-emerald-600 dark:text-emerald-500'
              }>
                Bag
              </span>
              <div className={`h-[1px] w-6 sm:w-10 ${!isCart ? 'bg-emerald-500' : 'bg-dark-200 dark:bg-dark-800'}`} />
              <span className={isCheckout
                ? 'text-primary-600 dark:text-primary-400 border-b-2 border-primary-500 pb-0.5'
                : 'text-dark-400 dark:text-dark-500'
              }>
                Address
              </span>
              <div className="h-[1px] w-6 sm:w-10 bg-dark-200 dark:bg-dark-800" />
              <span className="text-dark-400 dark:text-dark-500">
                Payment
              </span>
            </div>

            {/* Secure Trust Badge */}
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400">
              <svg className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-500 fill-emerald-100 dark:fill-emerald-950/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span className="hidden sm:inline tracking-wider">100% SECURE</span>
            </div>
          </div>

          {/* Mobile Checkout Header */}
          <div className="flex md:hidden items-center justify-between gap-2">
            {/* Back Button */}
            <button
              onClick={() => navigate(-1)}
              className="p-1 text-dark-700 dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-800 rounded-lg transition-colors"
              aria-label="Go Back"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>

            {/* Title / Info */}
            <div className="text-center flex-1">
              <h1 className="font-semibold text-sm text-dark-900 dark:text-white select-none">
                {isCart ? `Shopping Bag (${cartCount})` : 'Secure Checkout'}
              </h1>
              {isCart && (
                <p className="text-[10px] text-dark-400 dark:text-dark-500 mt-0.5 select-none">
                  Step 1 of 3: Review Items
                </p>
              )}
              {isCheckout && (
                <p className="text-[10px] text-dark-400 dark:text-dark-500 mt-0.5 select-none">
                  Step 2 of 3: Delivery Address
                </p>
              )}
            </div>

            {/* Wishlist Link */}
            <Link
              to="/wishlist"
              className="relative p-1.5 text-dark-700 dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-800 rounded-lg transition-colors"
              aria-label="Wishlist"
            >
              <Heart size={20} strokeWidth={2} />
              {wishlistCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] bg-primary-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center px-0.5">
                  {wishlistCount}
                </span>
              )}
            </Link>
          </div>

        </div>
      </header>
    );
  }

  return (
    <>
      {/* ── Announcement Bar ─────────────────────────── */}
      {!['/cart', '/checkout'].includes(location.pathname) && announcementTexts.length > 0 && (
        <div className="bg-dark-950 text-white text-xs py-2 overflow-hidden">
          <div className="marquee-wrapper">
            <div className="marquee-content px-8 space-x-12">
              {[...announcementTexts, ...announcementTexts].map((text, i) => (
                <span key={i} className="inline-flex items-center gap-2 font-medium tracking-wide">
                  <span className="w-1 h-1 rounded-full bg-primary-400 inline-block" />
                  {text}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Main Header ──────────────────────────────── */}
      <header
        className={`sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-dark-100 transition-all duration-300 ${scrolled ? 'shadow-md py-2' : 'py-4'
          }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">

            {/* Logo */}
            <Link to="/" className="flex-shrink-0 group">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-black to-neutral-800 flex items-center justify-center shadow-sm group-hover:shadow-primary-200 group-hover:shadow-md transition-shadow">
                  <ShoppingBag size={16} strokeWidth={2} className="text-white" />
                </div>
                <span className="font-display font-bold text-xl text-dark-950 tracking-tight">
                  Trend<span className="text-primary-600">Hive</span>
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden xl:flex items-center gap-0.5">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${link.highlight
                    ? 'text-primary-600 hover:bg-primary-50 font-semibold'
                    : 'text-dark-700 hover:text-dark-950 hover:bg-dark-50'
                    }`}
                >
                  {link.label}
                  {link.highlight && (
                    <span className="ml-1.5 inline-block px-1.5 py-0.5 text-[10px] font-bold rounded bg-primary-600 text-white leading-none">
                      HOT
                    </span>
                  )}
                </Link>
              ))}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-1">

              {/* Search Button */}
              <button
                onClick={() => setSearchOpen(true)}
                className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl border border-dark-200 text-dark-500 hover:border-primary-400 hover:text-primary-600 text-sm transition-all duration-150 group"
                aria-label="Search"
              >
                <Search size={15} strokeWidth={2} />
                <span className="text-xs text-dark-400 w-28 text-left hidden md:block">Search products...</span>
                <span className="hidden md:flex items-center gap-0.5 text-[10px] text-dark-300 border border-dark-200 rounded px-1 py-0.5 ml-1">
                  <span>⌘</span><span>K</span>
                </span>
              </button>

              {/* Mobile search icon */}
              <button
                onClick={() => setSearchOpen(true)}
                className="sm:hidden btn-ghost p-2 rounded-xl"
                aria-label="Search"
              >
                <Search size={20} strokeWidth={1.75} className="text-dark-700" />
              </button>

              {/* ── Dark / Light Mode Toggle — hidden on mobile ── */}
              <button
                onClick={toggleTheme}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="hidden sm:flex btn-ghost p-2 rounded-xl relative group"
              >
                {isDark ? (
                  <Sun size={19} strokeWidth={1.75} className="text-amber-400 group-hover:rotate-12 transition-transform duration-300" />
                ) : (
                  <Moon size={19} strokeWidth={1.75} className="text-dark-600 group-hover:-rotate-12 transition-transform duration-300" />
                )}
              </button>

              {/* Wishlist — hidden on mobile, shown on sm+ */}
              <Link to="/wishlist" className="relative hidden sm:flex btn-ghost p-2 rounded-xl" aria-label="Wishlist">
                <Heart size={20} strokeWidth={1.75} className="text-dark-700" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-primary-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                    {wishlistCount > 9 ? '9+' : wishlistCount}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <button
                onClick={() => setCartDrawerOpen(true)}
                className="relative btn-ghost p-2 rounded-xl"
                aria-label="Cart"
              >
                <ShoppingBag size={20} strokeWidth={1.75} className="text-dark-700" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-primary-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </button>

              {/* User Menu */}
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen((v) => !v)}
                  className="btn-ghost p-2 rounded-xl flex items-center gap-1.5"
                  aria-label="Account"
                >
                  {currentUser ? (
                    currentUser.avatar ? (
                      <img
                        src={currentUser.avatar}
                        alt="Avatar"
                        className="w-6 h-6 rounded-full object-cover border border-dark-200"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center text-[10px] font-bold text-white uppercase shadow-sm">
                        {currentUser.fullName.charAt(0)}
                      </div>
                    )
                  ) : (
                    <User size={20} strokeWidth={1.75} className="text-dark-700" />
                  )}
                  {currentUser && unreadNotificationsCount > 0 && (
                    <span className="absolute top-1 right-5 w-2.5 h-2.5 bg-primary-600 border-2 border-white rounded-full shadow-sm" />
                  )}
                  <ChevronDown
                    size={14}
                    className={`text-dark-400 transition-transform duration-150 ${userMenuOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {userMenuOpen && (
                  <div
                    className={`absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-dark-100 py-2 z-50 transition-all ${menuFading
                      ? 'opacity-0 -translate-y-1.5 scale-[0.97] duration-[400ms] ease-out pointer-events-none'
                      : 'opacity-100 translate-y-0 scale-100 duration-150 ease-in pointer-events-auto'
                      }`}
                  >
                    {currentUser ? (
                      /* Authenticated User Menu */
                      <>
                        <div className="px-4 py-2.5 border-b border-dark-100 mb-1.5 select-none">
                          <p className="text-xs font-bold text-dark-400 uppercase tracking-wider">Account</p>
                          <p className="text-sm font-bold text-dark-900 truncate leading-snug mt-0.5">{currentUser.fullName}</p>
                          <p className="text-[11px] text-dark-500 truncate mt-0.5">{currentUser.email}</p>
                        </div>
                        <Link
                          to="/account/profile"
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-dark-700 hover:bg-dark-50 hover:text-dark-950 transition-colors"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <User size={15} className="text-dark-400" />
                          My Profile
                        </Link>
                        <Link
                          to="/account/orders"
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-dark-700 hover:bg-dark-50 hover:text-dark-950 transition-colors"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <Package size={15} className="text-dark-400" />
                          My Orders
                        </Link>
                        <Link
                          to="/account/notifications"
                          className="flex items-center justify-between px-4 py-2.5 text-sm text-dark-700 hover:bg-dark-50 hover:text-dark-950 transition-colors"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <div className="flex items-center gap-3">
                            <Bell size={15} className="text-dark-400" />
                            Notifications
                          </div>
                          {unreadNotificationsCount > 0 && (
                            <span className="min-w-[16px] h-[16px] bg-primary-600 text-white text-[9px] font-black rounded-full flex items-center justify-center px-1">
                              {unreadNotificationsCount}
                            </span>
                          )}
                        </Link>
                        <div className="border-t border-dark-100 my-1.5" />
                        <button
                          onClick={() => {
                            logout();
                            setUserMenuOpen(false);
                            navigate('/');
                          }}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors text-left"
                        >
                          <LogOut size={15} className="text-red-400" />
                          Sign Out
                        </button>
                      </>
                    ) : (
                      /* Guest User Menu */
                      <>
                        <Link
                          to="/login"
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-dark-700 hover:bg-dark-50 hover:text-dark-950 transition-colors"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <LogIn size={15} className="text-dark-400" />
                          Sign In
                        </Link>
                        <Link
                          to="/register"
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-dark-700 hover:bg-dark-50 hover:text-dark-950 transition-colors"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <User size={15} className="text-dark-400" />
                          Create Account
                        </Link>
                        <div className="border-t border-dark-100 my-1" />
                        <Link
                          to="/account/orders"
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-dark-700 hover:bg-dark-50 transition-colors"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <Package size={15} className="text-dark-400" />
                          My Orders
                        </Link>
                        <Link
                          to="/account/notifications"
                          className="flex items-center justify-between px-4 py-2.5 text-sm text-dark-700 hover:bg-dark-50 transition-colors"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <div className="flex items-center gap-3">
                            <Bell size={15} className="text-dark-400" />
                            Notifications
                          </div>
                          {unreadNotificationsCount > 0 && (
                            <span className="min-w-[16px] h-[16px] bg-primary-600 text-white text-[9px] font-black rounded-full flex items-center justify-center px-1">
                              {unreadNotificationsCount}
                            </span>
                          )}
                        </Link>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Mobile Menu Toggle */}
              <button
                className="xl:hidden btn-ghost p-2 rounded-xl ml-1"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Toggle menu"
              >
                {mobileOpen
                  ? <X size={22} className="text-dark-700" />
                  : <Menu size={22} className="text-dark-700" />
                }
              </button>
            </div>
          </div>
        </div>

        {/* ── Mobile Nav Drawer ─────────────────────────── */}
        {mobileOpen && (
          <div className="xl:hidden border-t border-dark-100 bg-white animate-slide-up">
            <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-1">

              {/* Nav Links */}
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 py-3 rounded-xl text-sm font-medium transition-colors ${link.highlight
                    ? 'text-primary-600 bg-primary-50 font-semibold'
                    : 'text-dark-700 hover:bg-dark-50'
                    }`}
                >
                  {link.label}
                  {link.highlight && <span className="ml-1.5 inline-block px-1.5 py-0.5 text-[9px] font-bold rounded bg-primary-600 text-white leading-none">HOT</span>}
                </Link>
              ))}

              {/* Divider */}
              <div className="my-1.5 border-t border-dark-100" />

              {/* Mobile-only quick actions */}
              <div className="flex items-center gap-2 px-3 py-2">
                {/* Dark Mode Toggle */}
                <button
                  onClick={() => { toggleTheme(); setMobileOpen(false); }}
                  className="flex items-center gap-2.5 flex-1 py-2.5 px-3 rounded-xl bg-dark-50 text-sm font-medium text-dark-700 hover:bg-dark-100 transition-colors"
                >
                  {isDark
                    ? <><Sun size={16} className="text-amber-400" /> Light Mode</>
                    : <><Moon size={16} className="text-dark-500" /> Dark Mode</>
                  }
                </button>

                {/* Wishlist shortcut */}
                <Link
                  to="/wishlist"
                  onClick={() => setMobileOpen(false)}
                  className="relative flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-dark-50 text-sm font-medium text-dark-700 hover:bg-dark-100 transition-colors"
                >
                  <Heart size={16} className="text-dark-500" />
                  Wishlist
                  {wishlistCount > 0 && (
                    <span className="ml-0.5 min-w-[16px] h-[16px] bg-primary-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center px-1">
                      {wishlistCount}
                    </span>
                  )}
                </Link>
              </div>

              {/* Account quick links (mobile only) */}
              {currentUser ? (
                <div className="flex flex-col gap-0.5">
                  <div className="px-3 py-2 flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                      {currentUser.fullName.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-dark-900 truncate">{currentUser.fullName}</p>
                      <p className="text-xs text-dark-400 truncate">{currentUser.email}</p>
                    </div>
                  </div>
                  <Link to="/account/profile" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-dark-700 hover:bg-dark-50 transition-colors">
                    <User size={15} className="text-dark-400" /> My Profile
                  </Link>
                  <Link to="/account/orders" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-dark-700 hover:bg-dark-50 transition-colors">
                    <Package size={15} className="text-dark-400" /> My Orders
                  </Link>
                  <Link to="/account/notifications" onClick={() => setMobileOpen(false)} className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm text-dark-700 hover:bg-dark-50 transition-colors">
                    <div className="flex items-center gap-2.5"><Bell size={15} className="text-dark-400" /> Notifications</div>
                    {unreadNotificationsCount > 0 && <span className="min-w-[16px] h-4 bg-primary-600 text-white text-[9px] font-black rounded-full flex items-center justify-center px-1">{unreadNotificationsCount}</span>}
                  </Link>
                  <button
                    onClick={() => { logout(); setMobileOpen(false); navigate('/'); }}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-red-600 hover:bg-red-50 transition-colors w-full text-left"
                  >
                    <LogOut size={15} className="text-red-400" /> Sign Out
                  </button>
                </div>
              ) : (
                <div className="flex gap-2 px-3 py-2">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 py-2.5 rounded-xl bg-dark-950 text-white text-sm font-semibold text-center transition-colors hover:bg-dark-800">
                    Sign In
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1 py-2.5 rounded-xl border border-dark-300 text-dark-700 text-sm font-semibold text-center transition-colors hover:bg-dark-50">
                    Register
                  </Link>
                </div>
              )}

            </div>
          </div>
        )}
      </header>

      {/* ── Search Overlay ────────────────────────────── */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[100] bg-dark-950/60 backdrop-blur-sm animate-fade-in"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="max-w-2xl mx-auto mt-24 px-4"
            onClick={(e) => e.stopPropagation()}
          >
            <form onSubmit={handleSearch} className="relative animate-slide-up">
              <Search
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400"
                strokeWidth={2}
              />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for products, brands, categories..."
                className="w-full pl-12 pr-14 py-4 rounded-2xl bg-white dark:bg-dark-900 text-dark-900 dark:text-white text-base shadow-2xl focus:outline-none focus:ring-2 focus:ring-primary-400 border border-dark-100 dark:border-dark-800"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-lg text-dark-400 hover:text-dark-700 transition-colors"
              >
                <X size={18} />
              </button>
            </form>

            {/* Suggestions Panel */}
            <div className="mt-3 bg-white dark:bg-dark-900 rounded-3xl border border-dark-100 dark:border-dark-800 shadow-2xl overflow-hidden animate-slide-up">
              {!searchQuery.trim() ? (
                /* Empty state - Show Trending & Recent Searches */
                <div className="p-6 flex flex-col gap-6">
                  {recentSearches.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-xs font-bold text-dark-400 dark:text-dark-500 uppercase tracking-wider">Recent Searches</h4>
                        <button
                          onClick={() => {
                            setRecentSearches([]);
                            localStorage.removeItem('trendhive_recent_searches');
                          }}
                          className="text-xs text-primary-600 hover:text-primary-700 font-bold transition-colors"
                        >
                          Clear All
                        </button>
                      </div>
                      <div className="flex flex-col gap-1">
                        {recentSearches.map((item, idx) => (
                          <div
                            key={idx}
                            onClick={() => handleSearchSubmit(null, item)}
                            className="flex items-center justify-between py-2 px-3 rounded-xl hover:bg-dark-50 dark:hover:bg-dark-800/50 cursor-pointer transition-colors group"
                          >
                            <span className="text-sm text-dark-700 dark:text-dark-300 font-medium group-hover:text-dark-950 dark:group-hover:text-white flex items-center gap-2">
                              <span className="text-xs text-dark-400">⏱</span>
                              {item}
                            </span>
                            <button
                              onClick={(e) => removeRecentSearch(e, item)}
                              className="text-dark-400 hover:text-red-500 p-1 rounded-lg hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors"
                              aria-label={`Remove search ${item}`}
                            >
                              <X size={13} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <h4 className="text-xs font-bold text-dark-400 dark:text-dark-500 uppercase tracking-wider mb-3">Trending Searches</h4>
                    <div className="flex flex-wrap gap-2">
                      {trendingSearches.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => handleSearchSubmit(null, tag)}
                          className="px-4 py-2 rounded-full border border-dark-200 dark:border-dark-800 bg-white dark:bg-dark-900 text-xs font-bold text-dark-700 dark:text-dark-300 hover:border-primary-500 hover:text-primary-600 dark:hover:border-primary-500 dark:hover:text-primary-400 hover:scale-102 hover:shadow-sm transition-all"
                        >
                          🔥 {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                /* Autocomplete suggestions */
                <div className="p-5 flex flex-col gap-5">
                  {/* Suggestions List */}
                  {searchSuggestions.length > 0 ? (
                    <div>
                      <h4 className="text-xs font-bold text-dark-400 dark:text-dark-500 uppercase tracking-wider px-3 mb-2.5">Products Found</h4>
                      <div className="grid gap-2">
                        {searchSuggestions.map((p) => (
                          <Link
                            key={p.id}
                            to={`/product/${p.slug}`}
                            onClick={() => {
                              saveSearchQuery(p.name);
                              setSearchOpen(false);
                              setSearchQuery('');
                            }}
                            className="flex items-center gap-3.5 p-2 rounded-2xl hover:bg-dark-50 dark:hover:bg-dark-800/50 transition-colors group"
                          >
                            <img
                              src={p.image}
                              alt={p.name}
                              className="w-12 h-14 rounded-xl object-cover border border-dark-100 dark:border-dark-800"
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-[10px] font-bold text-dark-400 uppercase tracking-widest">{p.brand}</p>
                              <p className="text-sm font-bold text-dark-800 dark:text-dark-200 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors truncate">{p.name}</p>
                              <p className="text-xs text-dark-500 mt-0.5">{p.category}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-bold text-dark-950 dark:text-white">₹{p.salePrice.toLocaleString('en-IN')}</p>
                              {p.price !== p.salePrice && (
                                <p className="text-[10px] text-dark-400 line-through">₹{p.price.toLocaleString('en-IN')}</p>
                              )}
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : (
                    /* Empty state when query matches nothing */
                    <div className="text-center py-8 text-dark-500">
                      <div className="w-12 h-12 rounded-full bg-dark-50 dark:bg-dark-800/50 flex items-center justify-center mx-auto mb-3">
                        <Search size={20} className="text-dark-300" />
                      </div>
                      <p className="text-sm font-bold text-dark-900 dark:text-white">No products found</p>
                      <p className="text-xs text-dark-400 mt-1">We couldn't find anything matching "{searchQuery}"</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <p className="text-center text-white/50 text-[10px] mt-3 select-none">
              Press <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-white/70">Enter</kbd> to search &nbsp;·&nbsp; <kbd onClick={() => setSearchOpen(false)} className="px-1.5 py-0.5 bg-white/10 rounded text-white/70 cursor-pointer hover:bg-white/20 hover:text-white transition-all select-none" title="Escape key">Esc</kbd> to close
            </p>
          </div>
        </div>
      )}

      {/* Mini Cart Drawer */}
      <MiniCartDrawer isOpen={cartDrawerOpen} onClose={() => setCartDrawerOpen(false)} />
    </>
  );
};

export default Header;
