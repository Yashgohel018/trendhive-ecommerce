// src/App.jsx
import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useTheme } from './context/ThemeContext';
import { useAdminAuth } from './context/AdminAuthContext';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import ScrollToTop from './components/layout/ScrollToTop';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';
import Checkout from './pages/Checkout';
import CheckoutSuccess from './pages/CheckoutSuccess';
import CheckoutFailure from './pages/CheckoutFailure';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyOtp from './pages/VerifyOtp';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import NotFound from './pages/NotFound';
import BrandsPage from './pages/BrandsPage';
// Static pages
import AboutUs       from './pages/static/AboutUs';
import Careers       from './pages/static/Careers';
import Press         from './pages/static/Press';
import Sustainability from './pages/static/Sustainability';
import FAQ           from './pages/static/FAQ';
import ShippingPolicy from './pages/static/ShippingPolicy';
import ReturnsPolicy from './pages/static/ReturnsPolicy';
import TrackOrder    from './pages/static/TrackOrder';
import SizeGuide     from './pages/static/SizeGuide';
import GiftCards     from './pages/static/GiftCards';
import LegalPage     from './pages/static/LegalPage';
// Admin Pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminForgotPassword from './pages/admin/AdminForgotPassword';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
import AdminUsers from './pages/admin/AdminUsers';
import AdminReviews from './pages/admin/AdminReviews';
import AdminCoupons from './pages/admin/AdminCoupons';
import AdminAnnouncements from './pages/admin/AdminAnnouncements';
import RequireAdmin from './components/admin/RequireAdmin';
import AdminErrorBoundary from './components/admin/AdminErrorBoundary';
// Stage 11 + Stage 12
import { ThemeProvider } from './context/ThemeContext';
import QuickViewModal from './components/product/QuickViewModal';
import { useShop } from './context/ShopContext';
import usePageMeta from './hooks/usePageMeta';
import Blog from './pages/Blog';



// Storefront wrapper — renders Header, routes, Footer, and global QuickViewModal
// Also clears the admin session flag so browser Forward cannot re-enter the admin portal
const Storefront = () => {
  const { quickViewProduct, setQuickViewProduct } = useShop();
  const { adminLogout } = useAdminAuth();

  useEffect(() => {
    if (sessionStorage.getItem('trendhive_admin_active_tab') === 'true') {
      adminLogout();
      sessionStorage.removeItem('trendhive_admin_active_tab');
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col animate-fade-in">
      <Header />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/product/:slug" element={<ProductDetail />} />
          <Route path="/category/:slug" element={<Products />} />
          <Route path="/brands" element={<BrandsPage />} />
          <Route path="/search" element={<Products />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/checkout/success/:orderId" element={<CheckoutSuccess />} />
          <Route path="/checkout/failure" element={<CheckoutFailure />} />
          <Route path="/account/orders" element={<Orders />} />
          <Route path="/account/orders/:orderId" element={<OrderDetail />} />
          <Route path="/account/profile" element={<Profile />} />
          <Route path="/account/notifications" element={<Notifications />} />
          {/* Company pages */}
          <Route path="/about"          element={<AboutUs />} />
          <Route path="/careers"        element={<Careers />} />
          <Route path="/press"          element={<Press />} />
          <Route path="/sustainability" element={<Sustainability />} />
          <Route path="/blog"           element={<Blog />} />
          {/* Help pages */}
          <Route path="/faq"            element={<FAQ />} />
          <Route path="/shipping"       element={<ShippingPolicy />} />
          <Route path="/returns"        element={<ReturnsPolicy />} />
          <Route path="/track"          element={<TrackOrder />} />
          <Route path="/size-guide"     element={<SizeGuide />} />
          {/* Shop pages */}
          <Route path="/gift-cards"     element={<GiftCards />} />
          {/* Legal */}
          <Route path="/privacy"        element={<LegalPage type="privacy" />} />
          <Route path="/terms"          element={<LegalPage type="terms" />} />
          <Route path="/cookies"        element={<LegalPage type="cookies" />} />
          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      <Footer />
      {/* Global Quick View Modal */}
      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </div>
  );
};

/* ── Themed Toaster — reads dark mode from context ── */
const ThemedToaster = () => {
  const { isDark } = useTheme();
  return (
    <Toaster
      position="top-right"
      containerStyle={{ top: 90 }}
      toastOptions={{
        duration: 3000,
        style: {
          background: isDark ? '#1e1f23' : '#111111',
          color: isDark ? '#e8e8ec' : '#ffffff',
          borderRadius: '12px',
          fontSize: '14px',
          fontWeight: '500',
          border: isDark ? '1px solid #2a2b30' : 'none',
          boxShadow: isDark
            ? '0 8px 24px rgba(0,0,0,0.6)'
            : '0 4px 12px rgba(0,0,0,0.4)',
        },
        success: { iconTheme: { primary: '#10b981', secondary: isDark ? '#1e1f23' : '#ffffff' } },
        error:   { iconTheme: { primary: '#f87171', secondary: isDark ? '#1e1f23' : '#ffffff' } },
      }}
    />
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Public admin routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/forgot-password" element={<AdminForgotPassword />} />
          <Route path="/admin" element={<AdminErrorBoundary><RequireAdmin><AdminDashboard /></RequireAdmin></AdminErrorBoundary>} />
          <Route path="/admin/products" element={<AdminErrorBoundary><RequireAdmin><AdminProducts /></RequireAdmin></AdminErrorBoundary>} />
          <Route path="/admin/orders" element={<AdminErrorBoundary><RequireAdmin><AdminOrders /></RequireAdmin></AdminErrorBoundary>} />
          <Route path="/admin/users" element={<AdminErrorBoundary><RequireAdmin><AdminUsers /></RequireAdmin></AdminErrorBoundary>} />
          <Route path="/admin/reviews" element={<AdminErrorBoundary><RequireAdmin><AdminReviews /></RequireAdmin></AdminErrorBoundary>} />
          <Route path="/admin/coupons" element={<AdminErrorBoundary><RequireAdmin><AdminCoupons /></RequireAdmin></AdminErrorBoundary>} />
          <Route path="/admin/announcements" element={<AdminErrorBoundary><RequireAdmin><AdminAnnouncements /></RequireAdmin></AdminErrorBoundary>} />

          {/* ── Standalone auth pages (no navbar, no footer, no announcement bar) ── */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-otp" element={<VerifyOtp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* ── Storefront routes (with header + footer) ── */}
          <Route path="/*" element={<Storefront />} />
        </Routes>

        <ThemedToaster />
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;

