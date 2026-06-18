// src/pages/admin/AdminReviews.jsx
import { useState, useMemo } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { useShop } from '../../context/ShopContext';
import { useAdminAuth, getTokens } from '../../context/AdminAuthContext';
import {
  Star, Check, X, Trash2, Search, MessageSquare,
  ThumbsUp, ThumbsDown, Eye, Filter,
} from 'lucide-react';

const StarDisplay = ({ rating, size = 13 }) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map(i => (
      <Star
        key={i} size={size}
        fill={i <= Math.round(rating) ? '#f59e0b' : 'transparent'}
        color={i <= Math.round(rating) ? '#f59e0b' : '#374151'}
        strokeWidth={1.5}
      />
    ))}
  </div>
);

const STATUS_COLORS = {
  pending: '#f59e0b',
  approved: '#22c55e',
  rejected: '#ef4444',
};

const AdminReviews = () => {
  const { reviews = [], approveReview, rejectReview, deleteReview, productsList = [] } = useShop();
  const { theme } = useAdminAuth();
  const t = getTokens(theme);

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterRating, setFilterRating] = useState('all');
  const [selectedReview, setSelectedReview] = useState(null);

  const enrichedReviews = useMemo(() => {
    return reviews.map(r => {
      const product = productsList.find(p => p.id === r.productId || String(p.id) === String(r.productId));
      return { ...r, productName: product?.name || 'Unknown Product', productImage: product?.image || '' };
    });
  }, [reviews, productsList]);

  const filtered = useMemo(() => {
    return [...enrichedReviews]
      .sort((a, b) => new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0))
      .filter(r => {
        const status = r.status || 'pending';
        const matchSearch = !search
          || r.productName?.toLowerCase().includes(search.toLowerCase())
          || r.userName?.toLowerCase().includes(search.toLowerCase())
          || r.comment?.toLowerCase().includes(search.toLowerCase());
        const matchStatus = filterStatus === 'all' || status === filterStatus;
        const matchRating = filterRating === 'all' || Number(r.rating) === Number(filterRating);
        return matchSearch && matchStatus && matchRating;
      });
  }, [enrichedReviews, search, filterStatus, filterRating]);

  const stats = useMemo(() => {
    const total = reviews.length;
    const approved = reviews.filter(r => r.status === 'approved').length;
    const pending = reviews.filter(r => !r.status || r.status === 'pending').length;
    const rejected = reviews.filter(r => r.status === 'rejected').length;
    const avgRating = total > 0
      ? (reviews.reduce((s, r) => s + (r.rating || 0), 0) / total).toFixed(1)
      : '—';
    return { total, approved, pending, rejected, avgRating };
  }, [reviews]);

  // Refactored to use standard CSS classes and variables

  const STATUS_TABS = [
    { id: 'all', label: 'All' },
    { id: 'pending', label: `Pending (${stats.pending})` },
    { id: 'approved', label: `Approved (${stats.approved})` },
    { id: 'rejected', label: `Rejected (${stats.rejected})` },
  ];

  const handleApprove = (id) => {
    approveReview(id);
    if (selectedReview?.id === id) setSelectedReview(prev => ({ ...prev, status: 'approved' }));
  };
  const handleReject = (id) => {
    rejectReview(id);
    if (selectedReview?.id === id) setSelectedReview(prev => ({ ...prev, status: 'rejected' }));
  };
  const handleDelete = (id) => {
    deleteReview(id);
    if (selectedReview?.id === id) setSelectedReview(null);
  };

  return (
    <AdminLayout>
      <div className="admin-container">

        {/* Header */}
        <div className="admin-header">
          <div className="admin-header-row">
            <div className="admin-header-indicator" />
            <h1 className="admin-header-title">
              Reviews
            </h1>
          </div>
          <p className="admin-header-subtitle">
            Moderate customer reviews and control what appears on product pages
          </p>
        </div>

        {/* Stats */}
        <div className="admin-stats-grid">
          {[
            { label: 'Total Reviews', value: stats.total, icon: MessageSquare, color: t.accent },
            { label: 'Approved', value: stats.approved, icon: ThumbsUp, color: t.accentGreen },
            { label: 'Pending', value: stats.pending, icon: Eye, color: t.accentAmber },
            { label: 'Rejected', value: stats.rejected, icon: ThumbsDown, color: t.accentRed },
            { label: 'Avg Rating', value: stats.avgRating, icon: Star, color: t.accentPurple },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="admin-card">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[var(--admin-text-muted)] text-[10px] font-semibold uppercase tracking-wider">
                  {label}
                </span>
                <Icon size={14} color={color} strokeWidth={1.75} />
              </div>
              <div className="text-2xl font-extrabold" style={{ color }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2.5 mb-4 items-center">
          {/* Status tabs */}
          <div className="flex gap-1.5 flex-wrap">
            {STATUS_TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilterStatus(tab.id)}
                className={`admin-btn-pill ${filterStatus === tab.id ? 'active' : ''}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Rating filter */}
          <select
            value={filterRating}
            onChange={e => setFilterRating(e.target.value)}
            className="admin-select !w-auto min-w-[120px]"
          >
            <option value="all">All Ratings</option>
            {[5, 4, 3, 2, 1].map(r => (
              <option key={r} value={r}>{r} Star{r > 1 ? 's' : ''}</option>
            ))}
          </select>

          {/* Search */}
          <div className="relative flex-[1_1_240px] max-w-[360px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--admin-text-muted)] pointer-events-none" />
            <input
              type="text"
              placeholder="Search product, reviewer, or content..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="admin-input pl-9"
            />
          </div>
        </div>

        {/* Reviews Table */}
        {reviews.length === 0 ? (
          <div className="admin-card text-center py-20">
            <MessageSquare size={40} className="text-[var(--admin-text-muted)] mx-auto mb-4" strokeWidth={1} />
            <div className="text-[var(--admin-text)] font-bold text-base mb-1.5">No Reviews Yet</div>
            <div className="text-[var(--admin-text-muted)] text-sm">
              Customer reviews will appear here once they are submitted from product pages.
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filtered.map(review => {
              const status = review.status || 'pending';
              return (
                <div
                  key={review.id}
                  className="bg-[var(--admin-bg-surface)] border border-[var(--admin-border)] rounded-xl p-4 shadow-[var(--admin-shadow-card)] cursor-pointer hover:border-[var(--admin-accent)] transition-all duration-200"
                  style={{
                    borderLeft: `4px solid ${STATUS_COLORS[status] || 'var(--admin-border)'}`,
                  }}
                  onClick={() => setSelectedReview(review)}
                >
                  <div className="flex gap-3.5 flex-wrap">
                    {/* Product Image */}
                    {review.productImage && (
                      <img
                        src={review.productImage}
                        alt={review.productName}
                        className="w-13 h-13 object-cover rounded-lg flex-shrink-0 bg-[var(--admin-bg-elevated)]"
                        onError={e => { e.target.style.display = 'none'; }}
                      />
                    )}

                    <div className="flex-1 min-w-0">
                      {/* Row 1: Product + Status */}
                      <div className="flex items-center justify-between gap-2.5 mb-1.5">
                        <div className="text-[var(--admin-text)] font-bold text-[13px] truncate">
                          {review.productName}
                        </div>
                        <span className="admin-badge font-bold" style={{
                          background: `${STATUS_COLORS[status]}20`, color: STATUS_COLORS[status]
                        }}>
                          {status}
                        </span>
                      </div>

                      {/* Row 2: Reviewer + Rating + Date */}
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <span className="text-[var(--admin-text-sub)] text-xs font-semibold">{review.userName || 'Anonymous'}</span>
                        <StarDisplay rating={review.rating} />
                        <span className="text-[var(--admin-text-muted)] text-[11px]">
                          {review.date ? new Date(review.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' }) : '—'}
                        </span>
                      </div>

                      {/* Row 3: Review text */}
                      {review.comment && (
                        <p className="text-[var(--admin-text-sub)] text-xs leading-relaxed m-0 line-clamp-2">
                          "{review.comment}"
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-row sm:flex-col gap-1.5 flex-shrink-0 w-full sm:w-auto justify-end mt-2 sm:mt-0" onClick={e => e.stopPropagation()}>
                      {status !== 'approved' && (
                        <button
                          onClick={() => handleApprove(review.id)}
                          title="Approve"
                          className="w-8.5 h-8.5 rounded-lg border-none cursor-pointer bg-green-500/10 text-green-500 hover:bg-green-500/20 flex items-center justify-center transition-colors"
                        >
                          <Check size={16} strokeWidth={2.5} />
                        </button>
                      )}
                      {status !== 'rejected' && (
                        <button
                          onClick={() => handleReject(review.id)}
                          title="Reject"
                          className="w-8.5 h-8.5 rounded-lg border-none cursor-pointer bg-red-500/10 text-red-500 hover:bg-red-500/20 flex items-center justify-center transition-colors"
                        >
                          <X size={16} strokeWidth={2.5} />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(review.id)}
                        title="Delete"
                        className="w-8.5 h-8.5 rounded-lg border-none cursor-pointer bg-[var(--admin-border)] text-[var(--admin-text-muted)] hover:bg-red-500/10 hover:text-[var(--admin-accent-red)] flex items-center justify-center transition-all"
                      >
                        <Trash2 size={14} strokeWidth={2} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {filtered.length === 0 && (
              <div className="admin-card text-center py-14">
                <div className="text-[var(--admin-text-muted)] text-xs">No reviews match your filters.</div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Review Detail Modal ── */}
      {selectedReview && (
        <div
          className="admin-overlay admin-modal-container"
          onClick={e => { if (e.target === e.currentTarget) setSelectedReview(null); }}
        >
          <div className="admin-modal max-w-[560px] p-5 sm:p-7 shadow-[0_24px_80px_rgba(0,0,0,0.5)]">
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
              <div className="text-[var(--admin-text)] text-base font-extrabold">Review Detail</div>
              <button onClick={() => setSelectedReview(null)} className="admin-btn-secondary w-8.5 h-8.5 p-0 flex items-center justify-center">
                <X size={16} />
              </button>
            </div>

            {/* Product */}
            <div className="flex gap-3 mb-5">
              {selectedReview.productImage && (
                <img src={selectedReview.productImage} alt="" className="w-16 h-16 object-cover rounded-xl bg-[var(--admin-bg-elevated)]" onError={e => { e.target.style.display = 'none'; }} />
              )}
              <div>
                <div className="text-[var(--admin-text)] font-bold text-sm mb-1">{selectedReview.productName}</div>
                <StarDisplay rating={selectedReview.rating} size={15} />
              </div>
            </div>

            {/* Reviewer info */}
            <div className="bg-[var(--admin-bg-elevated)] border border-[var(--admin-border)] rounded-xl py-3 px-4 mb-4">
              <div className="text-[var(--admin-text-muted)] text-[10px] font-bold tracking-widest mb-2">REVIEWER</div>
              <div className="text-[var(--admin-text)] font-semibold text-[13px]">{selectedReview.userName || 'Anonymous'}</div>
              <div className="text-[var(--admin-text-muted)] text-[11px] mt-0.5">
                {selectedReview.date ? new Date(selectedReview.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : '—'}
              </div>
            </div>

            {/* Review text */}
            {selectedReview.comment && (
              <div className="bg-[var(--admin-bg-elevated)] border border-[var(--admin-border)] rounded-xl py-3 px-4 mb-4">
                <div className="text-[var(--admin-text-muted)] text-[10px] font-bold tracking-widest mb-2">REVIEW</div>
                <p className="text-[var(--admin-text-sub)] text-[13px] leading-relaxed m-0">"{selectedReview.comment}"</p>
              </div>
            )}

            {/* Current status */}
            <div className="flex items-center justify-between bg-[var(--admin-bg-elevated)] border border-[var(--admin-border)] rounded-xl py-3 px-4 mb-5">
              <span className="text-[var(--admin-text-muted)] text-[12px]">Current Status:</span>
              <span className="admin-badge font-bold" style={{
                background: `${STATUS_COLORS[selectedReview.status || 'pending']}20`,
                color: STATUS_COLORS[selectedReview.status || 'pending'],
              }}>
                {selectedReview.status || 'pending'}
              </span>
            </div>

            {/* Actions */}
            <div className="flex gap-2.5">
              {(selectedReview.status || 'pending') !== 'approved' && (
                <button
                  onClick={() => handleApprove(selectedReview.id)}
                  className="flex-1 py-3 rounded-lg border-none cursor-pointer bg-gradient-to-r from-green-500 to-green-600 text-white font-bold text-[13px] flex items-center justify-center gap-1.5"
                >
                  <Check size={15} /> Approve
                </button>
              )}
              {(selectedReview.status || 'pending') !== 'rejected' && (
                <button
                  onClick={() => handleReject(selectedReview.id)}
                  className="flex-1 py-3 rounded-lg border border-red-500/40 cursor-pointer bg-red-500/10 text-[var(--admin-accent-red)] font-bold text-[13px] flex items-center justify-center gap-1.5"
                >
                  <X size={15} /> Reject
                </button>
              )}
              <button
                onClick={() => handleDelete(selectedReview.id)}
                className="w-11.5 rounded-lg border border-[var(--admin-border)] cursor-pointer bg-[var(--admin-bg-elevated)] text-[var(--admin-accent-red)] flex items-center justify-center"
              >
                <Trash2 size={16} strokeWidth={2} />
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminReviews;
