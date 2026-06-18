// src/pages/admin/AdminUsers.jsx
import { useState, useMemo, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { useShop } from '../../context/ShopContext';
import { useAdminAuth, getTokens } from '../../context/AdminAuthContext';
import {
  Search, X, Users, ShoppingBag, Star, MapPin,
  ChevronRight, TrendingUp, UserCheck, UserX, Mail,
  Phone, Package, Award, GitBranch, Eye, Ban,
} from 'lucide-react';

const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;const Badge = ({ label, color }) => (
  <span className="admin-badge" style={{ background: `${color}20`, color }}>
    {label}
  </span>
);

const StarRating = ({ rating }) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map(i => (
      <Star
        key={i} size={12}
        fill={i <= Math.round(rating) ? '#f59e0b' : 'transparent'}
        color={i <= Math.round(rating) ? '#f59e0b' : 'var(--admin-border)'}
        strokeWidth={1.5}
      />
    ))}
  </div>
);

const AdminUsers = () => {
  const { allOrders = [], productsList = [], allUsers = [], toggleUserBan, loadCatalogData, loadAdminOrders } = useShop();
  const { theme } = useAdminAuth();

  useEffect(() => {
    if (loadCatalogData) loadCatalogData();
    if (loadAdminOrders) loadAdminOrders();
  }, []);

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // 'all' | 'active' | 'banned'
  const [selectedUser, setSelectedUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'orders' | 'addresses'

  const toggleBan = async (email) => {
    const success = await toggleUserBan(email);
    if (success && selectedUser?.email.toLowerCase() === email.toLowerCase()) {
      setSelectedUser(prev => ({ ...prev, isBanned: !prev.isBanned }));
    }
  };

  // Enrich users with order stats
  const enrichedUsers = useMemo(() => {
    return allUsers.map(u => {
      const userOrders = allOrders.filter(
        o => o.userEmail?.toLowerCase() === u.email.toLowerCase()
      );
      const totalSpend = userOrders
        .filter(o => o.status === 'DELIVERED')
        .reduce((s, o) => s + (o.total || 0), 0);
      return {
        ...u,
        orderCount: userOrders.length,
        totalSpend,
        userOrders,
      };
    });
  }, [allUsers, allOrders]);

  const filtered = useMemo(() => {
    return enrichedUsers.filter(u => {
      const matchSearch = !search
        || u.fullName?.toLowerCase().includes(search.toLowerCase())
        || u.email?.toLowerCase().includes(search.toLowerCase())
        || u.phone?.includes(search);
      const matchStatus = filterStatus === 'all'
        || (filterStatus === 'banned' && u.isBanned)
        || (filterStatus === 'active' && !u.isBanned);
      return matchSearch && matchStatus;
    });
  }, [enrichedUsers, search, filterStatus]);

  const stats = useMemo(() => {
    const total = allUsers.length;
    const banned = allUsers.filter(u => u.isBanned).length;
    const withOrders = enrichedUsers.filter(u => u.orderCount > 0).length;
    const totalRevenue = enrichedUsers.reduce((s, u) => s + u.totalSpend, 0);
    return { total, banned, withOrders, totalRevenue };
  }, [allUsers, enrichedUsers]);

  const STATUS_TABS = [
    { id: 'all', label: 'All Users' },
    { id: 'active', label: 'Active' },
    { id: 'banned', label: 'Banned' },
  ];

  return (
    <AdminLayout>
      <div className="admin-container">

        {/* Header */}
        <div className="admin-header">
          <div className="admin-header-row">
            <div className="admin-header-indicator" />
            <h1 className="admin-header-title">
              Users
            </h1>
          </div>
          <p className="admin-header-subtitle">
            {allUsers.length} registered customers in the system
          </p>
        </div>

        {/* Stats Row */}
        <div className="admin-stats-grid">
          {[
            { label: 'Total Users', value: stats.total, icon: Users, color: 'var(--admin-accent)' },
            { label: 'Active Users', value: stats.total - stats.banned, icon: UserCheck, color: 'var(--admin-accent-green)' },
            { label: 'With Orders', value: stats.withOrders, icon: ShoppingBag, color: 'var(--admin-accent-blue)' },
            { label: 'Total Revenue', value: fmt(stats.totalRevenue), icon: TrendingUp, color: 'var(--admin-accent-amber)' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="admin-card">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[var(--admin-text-muted)] text-[11px] font-semibold uppercase tracking-wider">
                  {label}
                </span>
                <div
                  className="w-[34px] h-[34px] rounded-lg flex items-center justify-center"
                  style={{ background: `${color}18`, border: `1px solid ${color}28` }}
                >
                  <Icon size={16} color={color} strokeWidth={1.75} />
                </div>
              </div>
              <div className="text-[var(--admin-text)] text-2xl font-extrabold tracking-tight">{value}</div>
            </div>
          ))}
        </div>

        {/* Filter Tabs + Search */}
        <div className="flex flex-wrap gap-2.5 mb-4 items-center">
          <div className="flex gap-1.5 overflow-x-auto pb-1 w-full sm:w-auto">
            {STATUS_TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilterStatus(tab.id)}
                className={`admin-btn-pill flex-shrink-0 ${filterStatus === tab.id ? 'active' : ''}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative flex-[1_1_240px] max-w-[360px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--admin-text-muted)] pointer-events-none" />
            <input
              type="text"
              placeholder="Search by name, email or phone..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="admin-input pl-9"
            />
          </div>
        </div>

        {/* Table */}
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                {['User', 'Contact', 'Orders', 'Total Spend', 'Loyalty Pts', 'Status', ''].map((h, i) => (
                  <th key={i}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(user => (
                <tr
                  key={user.email}
                  onClick={() => { setSelectedUser(user); setActiveTab('overview'); }}
                >
                  <td>
                    <div className="flex items-center gap-2.5">
                      <div className={`w-9 h-9 rounded-lg flex-shrink-0 flex items-center justify-center text-xs font-bold text-white ${
                        user.isBanned
                          ? 'bg-gradient-to-br from-red-500 to-red-700'
                          : 'bg-gradient-to-br from-neutral-800 to-neutral-600'
                      }`}>
                        {(user.fullName || '?')[0].toUpperCase()}
                      </div>
                      <div>
                        <div className="text-[var(--admin-text)] font-semibold text-[13px]">
                          {user.fullName || 'Unknown'}
                        </div>
                        {user.isGoogleUser && (
                          <div className="text-[var(--admin-text-muted)] text-[10px] mt-0.5">Google Account</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="text-[var(--admin-text-sub)] text-xs">{user.email}</div>
                    <div className="text-[var(--admin-text-muted)] text-[11px] mt-0.5">{user.phone || '—'}</div>
                  </td>
                  <td>
                    <div
                      className="font-bold text-xs"
                      style={{ color: user.orderCount > 0 ? 'var(--admin-accent-blue)' : 'var(--admin-text-muted)' }}
                    >
                      {user.orderCount}
                    </div>
                  </td>
                  <td className="font-bold text-[var(--admin-text)]">
                    {fmt(user.totalSpend)}
                  </td>
                  <td>
                    <div className="flex items-center gap-1">
                      <Award size={13} color="var(--admin-accent-amber)" strokeWidth={1.75} />
                      <span className="text-[var(--admin-accent-amber)] font-bold text-xs">
                        {user.loyaltyPoints || 0}
                      </span>
                    </div>
                  </td>
                  <td>
                    {user.isBanned
                      ? <Badge label="Banned" color="var(--admin-accent-red)" />
                      : <Badge label="Active" color="var(--admin-accent-green)" />
                    }
                  </td>
                  <td>
                    <div className="flex items-center gap-1 text-[var(--admin-accent)] text-[12px] font-semibold">
                      View <ChevronRight size={13} strokeWidth={2} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center text-[var(--admin-text-muted)] py-14 text-[13px]">
              No users found.
            </div>
          )}
        </div>
      </div>

      {/* ── Detail Drawer ── */}
      {selectedUser && (
        <div
          className="admin-overlay"
          onClick={e => { if (e.target === e.currentTarget) setSelectedUser(null); }}
        >
          <div className="admin-drawer">

            {/* Drawer Header */}
            <div className="flex items-start justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center text-lg font-bold text-white ${
                  selectedUser.isBanned
                    ? 'bg-gradient-to-br from-red-500 to-red-700'
                    : 'bg-gradient-to-br from-neutral-800 to-neutral-600'
                }`}>
                  {(selectedUser.fullName || '?')[0].toUpperCase()}
                </div>
                <div>
                  <div className="text-[var(--admin-text)] text-[17px] font-extrabold tracking-tight">
                    {selectedUser.fullName}
                  </div>
                  <div className="text-[var(--admin-text-muted)] text-[12px] mt-0.5">
                    {selectedUser.isGoogleUser ? '🔵 Google Account' : 'Email & Password'}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                className="admin-btn-secondary w-8.5 h-8.5 p-0 flex items-center justify-center flex-shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            {/* Status + Ban Toggle */}
            <div className="flex items-center justify-between bg-[var(--admin-bg-elevated)] border border-[var(--admin-border)] rounded-xl p-3 mb-4">
              <div className="flex items-center gap-2">
                {selectedUser.isBanned ? <UserX size={15} color="var(--admin-accent-red)" /> : <UserCheck size={15} color="var(--admin-accent-green)" />}
                <span className="text-[var(--admin-text-sub)] text-[13px] font-semibold">
                  Account Status:{' '}
                  <span style={{ color: selectedUser.isBanned ? 'var(--admin-accent-red)' : 'var(--admin-accent-green)' }}>
                    {selectedUser.isBanned ? 'Banned' : 'Active'}
                  </span>
                </span>
              </div>
              <button
                onClick={() => toggleBan(selectedUser.email)}
                className="admin-btn"
                style={{
                  background: selectedUser.isBanned ? 'rgba(22, 163, 74, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                  color: selectedUser.isBanned ? 'var(--admin-accent-green)' : 'var(--admin-accent-red)',
                }}
              >
                {selectedUser.isBanned ? <><UserCheck size={13} /> Unban</> : <><Ban size={13} /> Ban</>}
              </button>
            </div>

            {/* Tabs */}
            <div className="admin-tabs-nav">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'orders', label: `Orders (${selectedUser.orderCount})` },
                { id: 'addresses', label: `Addresses (${(selectedUser.addresses || []).length})` },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`admin-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="flex flex-col gap-3">

                {/* Contact */}
                <div className="bg-[var(--admin-bg-elevated)] border border-[var(--admin-border)] rounded-xl p-4">
                  <div className="text-[var(--admin-text-muted)] text-[10px] font-bold tracking-widest mb-3">CONTACT</div>
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center gap-2">
                      <Mail size={14} className="text-[var(--admin-text-muted)]" />
                      <span className="text-[var(--admin-text-sub)] text-[13px]">{selectedUser.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone size={14} className="text-[var(--admin-text-muted)]" />
                      <span className="text-[var(--admin-text-sub)] text-[13px]">{selectedUser.phone || '—'}</span>
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { label: 'Total Orders', value: selectedUser.orderCount, color: 'var(--admin-accent-blue)' },
                    { label: 'Total Spend', value: fmt(selectedUser.totalSpend), color: 'var(--admin-accent-green)' },
                    { label: 'Loyalty Points', value: selectedUser.loyaltyPoints || 0, color: 'var(--admin-accent-amber)' },
                    { label: 'Referrals', value: selectedUser.referredCount || 0, color: 'var(--admin-accent-purple)' },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="bg-[var(--admin-bg-elevated)] border border-[var(--admin-border)] rounded-xl p-3">
                      <div className="text-[var(--admin-text-muted)] text-[10px] font-semibold uppercase tracking-wider">{label}</div>
                      <div className="text-lg font-extrabold mt-1" style={{ color }}>{value}</div>
                    </div>
                  ))}
                </div>

                {/* Referral Code */}
                {selectedUser.referralCode && (
                  <div className="bg-[var(--admin-bg-elevated)] border border-[var(--admin-border)] rounded-xl p-4">
                    <div className="text-[var(--admin-text-muted)] text-[10px] font-bold tracking-widest mb-2">REFERRAL CODE</div>
                    <div className="flex items-center gap-2">
                      <GitBranch size={14} className="text-[var(--admin-accent-purple)]" />
                      <span className="text-[var(--admin-accent-purple)] text-[15px] font-bold tracking-wider">
                        {selectedUser.referralCode}
                      </span>
                      <span className="text-[var(--admin-text-muted)] text-[11px]">
                        · {selectedUser.referredCount || 0} referred · {fmt(selectedUser.referralRewardsEarned || 0)} earned
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && (
              <div className="flex flex-col gap-2.5">
                {(selectedUser.userOrders || []).length === 0 ? (
                  <div className="text-center text-[var(--admin-text-muted)] py-10 text-[13px]">
                    No orders yet.
                  </div>
                ) : (
                  [...(selectedUser.userOrders || [])]
                    .sort((a, b) => new Date(b.date) - new Date(a.date))
                    .map(order => (
                      <div
                        key={order.orderId}
                        className="bg-[var(--admin-bg-elevated)] border border-[var(--admin-border)] rounded-xl p-4"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[var(--admin-accent)] font-bold text-[13px]">{order.orderId}</span>
                          <span className="admin-badge" style={{
                            background: order.status === 'DELIVERED' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                            color: order.status === 'DELIVERED' ? '#22c55e' : '#f59e0b',
                          }}>
                            {order.status?.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[var(--admin-text-muted)] text-[11px]">
                            {new Date(order.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                            {' · '}{order.items?.length || 0} items
                          </span>
                          <span className="text-[var(--admin-text)] font-extrabold text-[14px]">{fmt(order.total)}</span>
                        </div>
                      </div>
                    ))
                )}
              </div>
            )}

            {/* Addresses Tab */}
            {activeTab === 'addresses' && (
              <div className="flex flex-col gap-2.5">
                {(selectedUser.addresses || []).length === 0 ? (
                  <div className="text-center text-[var(--admin-text-muted)] py-10 text-[13px]">
                    No saved addresses.
                  </div>
                ) : (
                  (selectedUser.addresses || []).map(addr => (
                    <div key={addr.id} className="bg-[var(--admin-bg-elevated)] border border-[var(--admin-border)] rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <MapPin size={14} className="text-[var(--admin-accent)]" />
                        <span className="text-[var(--admin-text)] font-semibold text-[13px]">{addr.fullName}</span>
                        {addr.isDefault && (
                          <span className="admin-badge" style={{ background: 'rgba(22, 163, 74, 0.15)', color: 'var(--admin-accent-green)' }}>
                            DEFAULT
                          </span>
                        )}
                        <span className="admin-badge" style={{ background: 'var(--admin-bg-surface)', color: 'var(--admin-text-muted)' }}>
                          {addr.addressType}
                        </span>
                      </div>
                      <div className="text-[var(--admin-text-sub)] text-[12px] leading-relaxed">
                        {addr.addressLine1}
                        {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                        <br />
                        {addr.city}, {addr.state} – {addr.pincode}
                      </div>
                      <div className="text-[var(--admin-text-muted)] text-[11px] mt-1">📞 {addr.phone}</div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminUsers;
