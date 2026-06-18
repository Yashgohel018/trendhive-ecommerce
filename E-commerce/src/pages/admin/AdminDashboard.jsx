// src/pages/admin/AdminDashboard.jsx
import { useMemo, useState, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { useShop } from '../../context/ShopContext';
import { useAdminAuth, getTokens } from '../../context/AdminAuthContext';
import { DollarSign, Package, ShoppingBag, Ticket, TrendingUp } from 'lucide-react';

const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

const STATUS_COLOR = {
  DELIVERED: '#22c55e', PROCESSING: '#f59e0b',
  PAYMENT_CONFIRMED: '#3b82f6', SHIPPED: '#8b5cf6',
  CANCELLED: '#ef4444', RETURN_REQUESTED: '#f97316', RETURNED: '#6b7280',
};
const CAT_COLORS = ['#3b82f6','#8b5cf6','#22c55e','#f59e0b','#ef4444','#f97316','#06b6d4','#ec4899'];
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

// ── SVG Charts ────────────────────────────────────────────────────────────────

const Sparkline = ({ values, color = '#111111', height = 42, width = 160 }) => {
  if (!values || values.length < 2) return null;
  const max = Math.max(...values, 1); const min = Math.min(...values, 0); const range = max - min || 1;
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * width;
    const y = height - ((v - min) / range) * (height - 4) - 2;
    return `${x},${y}`;
  });
  const gId = `sp-${color.replace('#','')}`;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ display: 'block' }}>
      <defs>
        <linearGradient id={gId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`M${pts.join(' L')} L${width},${height} L0,${height} Z`} fill={`url(#${gId})`} />
      <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Donut = ({ slices, size = 120 }) => {
  const r = 42; const cx = size / 2; const cy = size / 2;
  const total = slices.reduce((s, sl) => s + sl.value, 0) || 1;
  let cum = 0;
  const paths = [];
  for (const sl of slices) {
    const s = (cum / total) * 2 * Math.PI - Math.PI / 2;
    const nextCum = cum + sl.value;
    const e = (nextCum / total) * 2 * Math.PI - Math.PI / 2;
    const la = e - s > Math.PI ? 1 : 0;
    paths.push({
      ...sl,
      d: `M${cx},${cy} L${cx + r * Math.cos(s)},${cy + r * Math.sin(s)} A${r},${r} 0 ${la},1 ${cx + r * Math.cos(e)},${cy + r * Math.sin(e)} Z`
    });
    cum = nextCum;
  }
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {paths.map((p, i) => <path key={i} d={p.d} fill={p.color} opacity="0.9" />)}
      <circle cx={cx} cy={cy} r={26} fill="transparent" />
    </svg>
  );
};

const BarChart = ({ data, color = '#111111', height = 130, tBg }) => {
  if (!data || data.length === 0) return null;
  const max = Math.max(...data.map(d => d.value), 1);
  const W = 580; const barW = (W / data.length) * 0.5; const gap = (W / data.length) * 0.5;
  const gId = 'bg' + color.replace('#','');
  return (
    <svg width="100%" height={height} viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={gId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.95" />
          <stop offset="100%" stopColor={color} stopOpacity="0.35" />
        </linearGradient>
      </defs>
      {data.map((d, i) => {
        const bH = Math.max((d.value / max) * (height - 28), d.value > 0 ? 4 : 0);
        const x = i * (barW + gap) + gap / 2;
        return (
          <g key={i}>
            <rect x={x} y={height - bH - 20} width={barW} height={bH} rx={5} fill={`url(#${gId})`} />
            <text x={x + barW / 2} y={height - 4} textAnchor="middle" fontSize="9" fill="#888">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
};

// ── Stat Card ─────────────────────────────────────────────────────────────────

const StatCard = ({ title, value, sub, sparkData, sparkColor, LucideIcon, iconColor }) => (
  <div className="admin-card px-[22px] py-5 flex flex-col gap-3.5">
    <div className="flex items-start justify-between">
      <div>
        <div className="text-[var(--admin-text-muted)] text-[11px] font-semibold tracking-wider uppercase mb-2">{title}</div>
        <div className="text-[var(--admin-text)] text-2xl font-extrabold tracking-tight leading-none">{value}</div>
        {sub && <div className="text-[var(--admin-text-sub)] text-[11px] mt-1.5">{sub}</div>}
      </div>
      {LucideIcon && (
        <div
          className="w-[42px] h-[42px] rounded-xl border flex items-center justify-center flex-shrink-0"
          style={{ background: `${iconColor}18`, borderColor: `${iconColor}28` }}
        >
          <LucideIcon size={20} color={iconColor} strokeWidth={1.75} />
        </div>
      )}
    </div>
    {sparkData && <Sparkline values={sparkData} color={sparkColor || '#111111'} width={200} height={42} />}
  </div>
);

// ── Main Page ─────────────────────────────────────────────────────────────────

const AdminDashboard = () => {
  const { allOrders = [], productsList = [], coupons = [], loadCatalogData, loadAdminOrders } = useShop();
  const { theme } = useAdminAuth();
  const t = getTokens(theme);

  const [dateRangeType, setDateRangeType] = useState('all'); // 'all' | 'today' | '7days' | '30days' | 'custom'
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    if (loadCatalogData) loadCatalogData();
    if (loadAdminOrders) loadAdminOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    const now = new Date();
    return allOrders.filter(o => {
      const orderDate = new Date(o.date);
      if (dateRangeType === 'today') {
        const today = new Date();
        return orderDate.getDate() === today.getDate() &&
               orderDate.getMonth() === today.getMonth() &&
               orderDate.getFullYear() === today.getFullYear();
      }
      if (dateRangeType === '7days') {
        const diffTime = Math.abs(now - orderDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 7;
      }
      if (dateRangeType === '30days') {
        const diffTime = Math.abs(now - orderDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 30;
      }
      if (dateRangeType === 'custom') {
        if (!startDate && !endDate) return true;
        const start = startDate ? new Date(startDate) : new Date(0);
        const end = endDate ? new Date(endDate) : new Date();
        end.setHours(23, 59, 59, 999);
        return orderDate >= start && orderDate <= end;
      }
      return true; // 'all'
    });
  }, [allOrders, dateRangeType, startDate, endDate]);

  const rangeMetrics = useMemo(() => {
    const total = filteredOrders.length;
    const gross = filteredOrders.reduce((sum, o) => sum + o.total, 0);
    const aov = total > 0 ? gross / total : 0;
    const totalDiscounts = filteredOrders.reduce((sum, o) => {
      const original = o.items.reduce((s, item) => s + (item.price * item.quantity), 0);
      return sum + Math.max(0, original - o.total);
    }, 0);
    return { gross, total, aov, totalDiscounts };
  }, [filteredOrders]);

  const handleExportCSV = () => {
    const headers = ['Order ID', 'Date', 'Customer Email', 'Gross Amount', 'Status', 'Payment Mode', 'Discount'];
    const rows = filteredOrders.map(o => {
      const originalTotal = o.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const discount = Math.max(0, originalTotal - o.total);
      return [
        o.orderId,
        new Date(o.date).toLocaleDateString(),
        o.userEmail,
        o.total,
        o.status,
        o.payment,
        discount
      ];
    });
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `sales_report_${dateRangeType}_${new Date().toISOString().slice(0,10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const stats = useMemo(() => {
    const delivered = allOrders.filter(o => o.status === 'DELIVERED');
    const revenue = delivered.reduce((s, o) => s + (o.total || 0), 0);
    const now = new Date();
    const monthly = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (6 - i), 1);
      return {
        label: MONTHS[d.getMonth()],
        value: allOrders.filter(o => {
          const od = new Date(o.date);
          return od.getMonth() === d.getMonth() && od.getFullYear() === d.getFullYear() && o.status === 'DELIVERED';
        }).reduce((s, o) => s + (o.total || 0), 0),
      };
    });
    const sparkOrders = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (6 - i), 1);
      return allOrders.filter(o => { const od = new Date(o.date); return od.getMonth() === d.getMonth() && od.getFullYear() === d.getFullYear(); }).length;
    });
    const statusCounts = Object.entries(
      allOrders.reduce((acc, o) => { acc[o.status] = (acc[o.status] || 0) + 1; return acc; }, {})
    ).map(([label, value], i) => ({ label, value, color: CAT_COLORS[i % CAT_COLORS.length] }));
    const catCounts = productsList.reduce((acc, p) => { acc[p.category || 'Other'] = (acc[p.category || 'Other'] || 0) + 1; return acc; }, {});
    const categorySlices = Object.entries(catCounts).map(([label, value], i) => ({ label, value, color: CAT_COLORS[i % CAT_COLORS.length] }));
    const recent = [...allOrders].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8);
    return {
      revenue, totalOrders: allOrders.length,
      activeProducts: productsList.filter(p => p.inStock !== false).length,
      activeCoupons: coupons.filter(c => c.isActive).length,
      monthly, sparkRevenue: monthly.map(m => m.value), sparkOrders,
      statusCounts, categorySlices, recent,
    };
  }, [allOrders, productsList, coupons]);

  // Refactored to use standard CSS classes and variables

  return (
    <AdminLayout>
      <div className="admin-container">
        {/* Page title */}
        <div className="admin-header">
          <div className="admin-header-row">
            <div className="admin-header-indicator" />
            <h1 className="admin-header-title">Dashboard</h1>
          </div>
          <p className="admin-header-subtitle">Welcome back — here's what's happening with your store.</p>
        </div>

        {/* KPI row */}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4 mb-6">
          <StatCard title="Total Revenue" value={fmt(stats.revenue)} sub="From delivered orders" LucideIcon={DollarSign} iconColor="#22c55e" sparkData={stats.sparkRevenue} sparkColor="#22c55e" />
          <StatCard title="Total Orders" value={stats.totalOrders} sub={`${allOrders.filter(o=>o.status==='PROCESSING').length} currently processing`} LucideIcon={Package} iconColor="#8b5cf6" sparkData={stats.sparkOrders} sparkColor="#8b5cf6" />
          <StatCard title="Active Products" value={stats.activeProducts} sub={`${productsList.length} in catalog`} LucideIcon={ShoppingBag} iconColor="#3b82f6" />
          <StatCard title="Active Coupons" value={stats.activeCoupons} sub={`${coupons.length} total codes`} LucideIcon={Ticket} iconColor="#f59e0b" />
        </div>

        {/* Sales Report Generator */}
        <div className="admin-card p-4 sm:p-6 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <div className="text-[var(--admin-text)] font-bold text-base">Sales Report Generator</div>
              <p className="text-[var(--admin-text-muted)] text-xs mt-1">Analyze transaction data, AOV, and export report sheets.</p>
            </div>
            
            {/* Range Presets & CSV Export */}
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={dateRangeType}
                onChange={(e) => setDateRangeType(e.target.value)}
                className="admin-select"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="7days">Last 7 Days</option>
                <option value="30days">Last 30 Days</option>
                <option value="custom">Custom Date Range</option>
              </select>

              {dateRangeType === 'custom' && (
                <div className="flex items-center gap-1.5">
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="admin-input !w-auto !py-1.5 !px-2.5 !text-xs"
                  />
                  <span className="text-[var(--admin-text-muted)] text-xs">to</span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="admin-input !w-auto !py-1.5 !px-2.5 !text-xs"
                  />
                </div>
              )}

              <button
                onClick={handleExportCSV}
                className="py-2 px-4 rounded-xl border-none bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold text-xs cursor-pointer shadow-[0_4px_12px_rgba(34,197,94,0.2)] hover:opacity-95 active:scale-[0.98] transition-all"
              >
                Export CSV Report
              </button>
            </div>
          </div>

          {/* Range Metrics Cards */}
          <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
            <div className="bg-[var(--admin-bg-base)] border border-[var(--admin-border)] rounded-xl p-4">
              <span className="text-[var(--admin-text-muted)] text-[10px] font-bold uppercase">Filtered Gross Revenue</span>
              <div className="text-[var(--admin-text)] text-xl font-extrabold mt-1">{fmt(rangeMetrics.gross)}</div>
            </div>
            <div className="bg-[var(--admin-bg-base)] border border-[var(--admin-border)] rounded-xl p-4">
              <span className="text-[var(--admin-text-muted)] text-[10px] font-bold uppercase">Filtered Orders Count</span>
              <div className="text-[var(--admin-text)] text-xl font-extrabold mt-1">{rangeMetrics.total}</div>
            </div>
            <div className="bg-[var(--admin-bg-base)] border border-[var(--admin-border)] rounded-xl p-4">
              <span className="text-[var(--admin-text-muted)] text-[10px] font-bold uppercase">Average Order Value</span>
              <div className="text-[var(--admin-text)] text-xl font-extrabold mt-1">{fmt(rangeMetrics.aov)}</div>
            </div>
            <div className="bg-[var(--admin-bg-base)] border border-[var(--admin-border)] rounded-xl p-4">
              <span className="text-[var(--admin-text-muted)] text-[10px] font-bold uppercase">Discounts Claimed</span>
              <div className="text-[var(--admin-text)] text-xl font-extrabold mt-1">{fmt(rangeMetrics.totalDiscounts)}</div>
            </div>
          </div>
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-4 mb-4">
          <div className="admin-card p-4 sm:p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="text-[var(--admin-text)] font-bold text-[15px]">Monthly Revenue</div>
              <div className="flex items-center gap-1.25 text-[var(--admin-accent-green)] text-xs font-semibold">
                <TrendingUp size={14} strokeWidth={2} /> Last 7 months
              </div>
            </div>
            <BarChart data={stats.monthly} color="#3b82f6" height={140} tBg={t.bgBase} />
            <div className="flex gap-2 mt-3 overflow-x-auto pb-0.5">
              {stats.monthly.map((m, i) => (
                <div key={i} className="text-center min-w-[48px]">
                  <div className="text-[var(--admin-accent)] text-[10px] font-bold">{fmt(m.value)}</div>
                  <div className="text-[var(--admin-text-muted)] text-[10px]">{m.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="admin-card p-4 sm:p-6">
            <div className="text-[var(--admin-text)] font-bold text-[15px] mb-4">Orders by Status</div>
            {stats.statusCounts.length > 0 ? (
              <>
                <div className="flex justify-center mb-4">
                  <Donut slices={stats.statusCounts} size={130} />
                </div>
                {stats.statusCounts.map((s, i) => (
                  <div key={i} className="flex items-center gap-2 mb-1.5">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: s.color }} />
                    <div className="text-[var(--admin-text-sub)] text-[11px] flex-1">{s.label.replace(/_/g,' ')}</div>
                    <div className="text-[var(--admin-text)] text-[11px] font-bold">{s.value}</div>
                  </div>
                ))}
              </>
            ) : <div className="text-[var(--admin-text-muted)] text-xs text-center pt-10">No orders yet</div>}
          </div>
        </div>

        {/* Category + Recent Orders */}
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4">
          <div className="admin-card p-4 sm:p-6">
            <div className="text-[var(--admin-text)] font-bold text-[15px] mb-4">Product Categories</div>
            {stats.categorySlices.length > 0 ? (
              <>
                <div className="flex justify-center mb-4">
                  <Donut slices={stats.categorySlices} size={130} />
                </div>
                {stats.categorySlices.map((s, i) => (
                  <div key={i} className="flex items-center gap-2 mb-1.5">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: s.color }} />
                    <div className="text-[var(--admin-text-sub)] text-[11px] flex-1">{s.label}</div>
                    <div className="text-[var(--admin-text)] text-[11px] font-bold">{s.value}</div>
                  </div>
                ))}
              </>
            ) : <div className="text-[var(--admin-text-muted)] text-xs text-center pt-10">No products</div>}
          </div>

          <div className="admin-card p-4 sm:p-6">
            <div className="text-[var(--admin-text)] font-bold text-[15px] mb-4">Recent Orders</div>
            {stats.recent.length === 0 ? (
              <div className="text-[var(--admin-text-muted)] text-[13px]">No orders yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="admin-table">
                  <thead>
                    <tr>
                      {['Order ID','Customer','Total','Status','Date'].map(h => (
                        <th key={h} className="text-[var(--admin-text-muted)] font-semibold text-[11px] tracking-wider uppercase px-3 py-2.5 text-left border-b border-[var(--admin-border)]">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recent.map(o => (
                      <tr key={o.orderId}>
                        <td className="py-[11px] px-3 border-b border-[var(--admin-border)] text-[13px] text-[var(--admin-accent)] font-bold whitespace-nowrap">{o.orderId}</td>
                        <td className="py-[11px] px-3 border-b border-[var(--admin-border)] text-[13px] text-[var(--admin-text-sub)] max-w-[160px] overflow-hidden text-ellipsis whitespace-nowrap">{o.userEmail}</td>
                        <td className="py-[11px] px-3 border-b border-[var(--admin-border)] text-[13px] text-[var(--admin-text)] font-bold whitespace-nowrap">{fmt(o.total)}</td>
                        <td className="py-[11px] px-3 border-b border-[var(--admin-border)] text-[13px]">
                          <span className="admin-badge" style={{ background: `${STATUS_COLOR[o.status]||'#555'}20`, color: STATUS_COLOR[o.status]||'#888' }}>
                            {o.status?.replace(/_/g,' ')}
                          </span>
                        </td>
                        <td className="py-[11px] px-3 border-b border-[var(--admin-border)] text-xs text-[var(--admin-text-muted)] whitespace-nowrap">
                          {new Date(o.date).toLocaleDateString('en-IN', { day:'2-digit', month:'short' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
