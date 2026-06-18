// src/components/admin/AdminLayout.jsx
import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAdminAuth, getTokens } from '../../context/AdminAuthContext';
import {
  LayoutDashboard, ShoppingBag, Package, Ticket, Megaphone,
  LogOut, ChevronLeft, ChevronRight, ExternalLink,
  Sun, Moon, User, Users, Star, Menu, X,
} from 'lucide-react';
import './admin.css';

const NAV_ITEMS = [
  { path: '/admin',               label: 'Dashboard',     Icon: LayoutDashboard },
  { path: '/admin/products',      label: 'Products',      Icon: ShoppingBag },
  { path: '/admin/orders',        label: 'Orders',        Icon: Package },
  { path: '/admin/users',         label: 'Users',         Icon: Users },
  { path: '/admin/reviews',       label: 'Reviews',       Icon: Star },
  { path: '/admin/coupons',       label: 'Coupons',       Icon: Ticket },
  { path: '/admin/announcements', label: 'Announcements', Icon: Megaphone },
];

// // Separate NavItem so isActive can be used outside NavLink children
const NavItem = ({ item, collapsed, onClick }) => (
  <NavLink
    to={item.path}
    end={item.path === '/admin'}
    onClick={onClick}
    className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''} ${collapsed ? 'justify-center' : 'justify-start'}`}
  >
    <item.Icon size={17} strokeWidth={1.75} className="flex-shrink-0" />
    {!collapsed && <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>}
  </NavLink>
);

const AdminLayout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { adminUser, adminLogout, theme, toggleTheme } = useAdminAuth();
  const navigate = useNavigate();
  const t = getTokens(theme);
  const isLight = theme === 'light';

  // Close mobile sidebar on resize to desktop
  useEffect(() => {
    const handler = () => { if (window.innerWidth >= 768) setMobileOpen(false); };
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  const handleLogout = () => {
    adminLogout();
    navigate('/admin/login', { replace: true });
  };

  // Sidebar inner content (shared between mobile overlay and desktop)
  const SidebarContent = ({ isOverlay = false }) => (
    <>
      {/* Logo bar */}
      <div className="admin-sidebar-logo-bar">
        <div className="admin-sidebar-logo-icon">T</div>

        {(!collapsed || isOverlay) && (
          <div className="flex-1 min-w-0">
            <div className="admin-sidebar-logo-text-title">TrendHive</div>
            <div className="admin-sidebar-logo-text-subtitle">ADMIN PORTAL</div>
          </div>
        )}

        {isOverlay ? (
          <button
            onClick={() => setMobileOpen(false)}
            className="p-1 rounded bg-white/5 text-white/50 border-none cursor-pointer w-7 h-7 flex items-center justify-center ml-auto hover:bg-white/10 hover:text-white transition-colors"
          >
            <X size={15} />
          </button>
        ) : (
          <button
            onClick={() => setCollapsed(c => !c)}
            className="p-1 rounded bg-white/5 text-white/40 border-none cursor-pointer w-7 h-7 flex items-center justify-center ml-auto hover:bg-white/10 hover:text-white transition-colors"
          >
            {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>
        )}
      </div>

      {/* Section label */}
      {(!collapsed || isOverlay) && (
        <div className="admin-sidebar-section-label">
          NAVIGATION
        </div>
      )}

      {/* Nav */}
      <nav className={`flex-1 flex flex-col gap-[3px] ${(collapsed && !isOverlay) ? 'px-2 py-3' : 'px-2 py-1 pb-3'}`}>
        {NAV_ITEMS.map(item => (
          <NavItem
            key={item.path}
            item={item}
            collapsed={collapsed && !isOverlay}
            onClick={isOverlay ? () => setMobileOpen(false) : undefined}
          />
        ))}
      </nav>

      {/* Bottom */}
      <div className="admin-sidebar-footer">
        {(!collapsed || isOverlay) && adminUser && (
          <div className="admin-sidebar-user-card">
            <div className="admin-sidebar-user-avatar">
              <User size={15} color="#fff" strokeWidth={2} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-white text-xs font-semibold overflow-hidden text-overflow-ellipsis whitespace-nowrap">
                {adminUser.name}
              </div>
              <div className="text-white/35 text-[10px] overflow-hidden text-overflow-ellipsis whitespace-nowrap">
                {adminUser.email}
              </div>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="admin-sidebar-logout-btn"
        >
          <LogOut size={16} strokeWidth={1.75} className="flex-shrink-0" />
          {(!collapsed || isOverlay) && <span>Logout</span>}
        </button>
      </div>
    </>
  );

  return (
    <div className={`admin-wrapper ${theme === 'light' ? 'admin-theme-light' : 'admin-theme-dark'} flex min-h-screen font-sans transition-colors duration-300`}>

      {/* ── Mobile Overlay Backdrop ── */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-[99] md:hidden"
        />
      )}

      {/* ── Mobile Sidebar (overlay) ── */}
      <aside
        className={`w-[260px] border-r border-white/5 flex flex-col fixed top-0 bottom-0 left-0 z-[100] overflow-hidden transition-transform duration-300 md:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ background: 'var(--admin-sidebar-bg)' }}
      >
        <SidebarContent isOverlay={true} />
      </aside>

      {/* ── Desktop Sidebar ── */}
      <aside
        className={`border-r border-white/5 flex flex-col fixed top-0 bottom-0 left-0 z-50 overflow-hidden transition-all duration-300 hidden md:flex ${
          collapsed ? 'w-[72px]' : 'w-[248px]'
        }`}
        style={{ background: 'var(--admin-sidebar-bg)' }}
      >
        <SidebarContent isOverlay={false} />
      </aside>

      {/* ── Main ── */}
      <main
        className={`flex-1 min-h-screen flex flex-col transition-all duration-300 ${
          collapsed ? 'md:ml-[72px]' : 'md:ml-[248px]'
        }`}
      >

        {/* Top bar */}
        <header className="sticky top-0 z-40 bg-[var(--admin-bg-surface)] border-b border-[var(--admin-border)] px-5 h-16 flex items-center justify-between shadow-sm transition-colors duration-300">
          <div className="flex items-center gap-3">
            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(true)}
              className="bg-[var(--admin-bg-elevated)] border border-[var(--admin-border)] text-[var(--admin-text-sub)] cursor-pointer w-9 h-9 rounded-lg flex md:hidden items-center justify-center flex-shrink-0 hover:text-[var(--admin-accent)] hover:border-[var(--admin-accent)] transition-colors"
            >
              <Menu size={17} strokeWidth={1.75} />
            </button>

            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_0_3px_rgba(34,197,94,0.2)]" />
              <span className="text-[var(--admin-text-muted)] text-xs font-medium">TrendHive Admin Portal</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--admin-border)] bg-[var(--admin-bg-elevated)] text-[var(--admin-text-sub)] hover:text-[var(--admin-accent)] hover:border-[var(--admin-accent)] cursor-pointer text-xs font-semibold transition-all duration-200"
            >
              {isLight ? (
                <>
                  <Moon size={14} strokeWidth={1.75} />
                  <span className="hidden sm:inline">Dark</span>
                </>
              ) : (
                <>
                  <Sun size={14} strokeWidth={1.75} />
                  <span className="hidden sm:inline">Light</span>
                </>
              )}
            </button>

            {/* View store */}
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--admin-border)] bg-[var(--admin-bg-elevated)] text-[var(--admin-text-sub)] hover:text-[var(--admin-accent)] hover:border-[var(--admin-accent)] cursor-pointer text-xs font-semibold transition-all duration-200 no-underline"
            >
              <ExternalLink size={12} />
              <span className="hidden sm:inline">Store</span>
            </a>
          </div>
        </header>

        {/* Page */}
        <div className="flex-1 p-4 sm:p-[18px] md:p-7 bg-[var(--admin-bg-base)] overflow-y-auto transition-colors duration-300">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
