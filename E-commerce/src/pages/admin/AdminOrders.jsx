// src/pages/admin/AdminOrders.jsx
import { useState, useMemo, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { useShop } from '../../context/ShopContext';
import { useAdminAuth, getTokens } from '../../context/AdminAuthContext';
import { X, ChevronRight, ArrowRight, Search } from 'lucide-react';

const STATUS_TABS = ['All','PROCESSING','PAYMENT_CONFIRMED','SHIPPED','DELIVERED','CANCELLED','RETURN_REQUESTED'];
const STATUS_COLOR = {
  DELIVERED:'#22c55e', PROCESSING:'#f59e0b', PAYMENT_CONFIRMED:'#3b82f6',
  SHIPPED:'#8b5cf6', CANCELLED:'#ef4444', RETURN_REQUESTED:'#f97316', RETURNED:'#6b7280',
};
const NEXT_STATUSES = {
  PROCESSING:['PAYMENT_CONFIRMED','CANCELLED'], PAYMENT_CONFIRMED:['SHIPPED','CANCELLED'],
  SHIPPED:['DELIVERED'], DELIVERED:['RETURN_REQUESTED'], RETURN_REQUESTED:['RETURNED'],
};
const fmt = n => `₹${Number(n||0).toLocaleString('en-IN')}`;

const Badge = ({ status }) => (
  <span className="admin-badge font-bold" style={{ background: `${STATUS_COLOR[status]||'#555'}20`, color: STATUS_COLOR[status]||'#888' }}>
    {status?.replace(/_/g,' ')}
  </span>
);

const AdminOrders = () => {
  const { allOrders = [], updateOrderStatus, loadAdminOrders } = useShop();
  const { theme } = useAdminAuth();
  const t = getTokens(theme);
  const [activeTab, setActiveTab] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [trackingInput, setTrackingInput] = useState('');
  const [statusSelect, setStatusSelect] = useState('');

  useEffect(() => {
    if (loadAdminOrders) loadAdminOrders();
  }, []);

  const filtered = useMemo(() => [...allOrders]
    .sort((a,b) => new Date(b.date)-new Date(a.date))
    .filter(o => (activeTab==='All'||o.status===activeTab) && (!search||o.orderId.toLowerCase().includes(search.toLowerCase())||o.userEmail?.toLowerCase().includes(search.toLowerCase())))
  , [allOrders, activeTab, search]);

  const tabCounts = useMemo(() => allOrders.reduce((acc,o)=>{acc[o.status]=(acc[o.status]||0)+1;return acc;},{}), [allOrders]);

  const openOrder = (order) => { setSelectedOrder(order); setTrackingInput(order.trackingDetails||''); setStatusSelect((NEXT_STATUSES[order.status]||[])[0]||''); };

  // Refactored to use standard CSS classes and variables

  return (
    <AdminLayout>
      <div className="admin-container">
        {/* Header */}
        <div className="admin-header">
          <div className="admin-header-row">
            <div className="admin-header-indicator" />
            <h1 className="admin-header-title">Orders</h1>
          </div>
          <p className="admin-header-subtitle">{allOrders.length} total orders in the system</p>
        </div>

        {/* Status tabs */}
        <div className="flex gap-1.5 mb-4 overflow-x-auto pb-1">
          {STATUS_TABS.map(tab => {
            const count = tab==='All' ? allOrders.length : (tabCounts[tab]||0);
            const isActive = activeTab===tab;
            return (
              <button key={tab} onClick={()=>setActiveTab(tab)} className={`admin-btn-pill flex items-center gap-1.5 ${isActive ? 'active' : ''}`}>
                {tab.replace(/_/g,' ')}
                {count>0 && <span className={`inline-flex items-center justify-center min-w-[17px] h-[17px] rounded-full text-[10px] font-bold leading-none ${isActive ? 'bg-[var(--admin-accent)] text-white' : 'bg-[var(--admin-bg-elevated)] text-[var(--admin-text-muted)]'}`}>{count}</span>}
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative max-w-[360px] mb-4">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--admin-text-muted)] pointer-events-none" />
          <input type="text" placeholder="Search by order ID or email..." value={search} onChange={e=>setSearch(e.target.value)} className="admin-input pl-9"/>
        </div>

        {/* Table */}
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                {['Order ID','Customer','Items','Total','Status','Date',''].map((h,i) => (
                  <th key={i}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(o => (
                <tr key={o.orderId} onClick={()=>openOrder(o)}>
                  <td className="text-[var(--admin-accent)] font-bold whitespace-nowrap">{o.orderId}</td>
                  <td className="text-[var(--admin-text-sub)] max-w-[160px] overflow-hidden text-ellipsis whitespace-nowrap">{o.userEmail}</td>
                  <td className="text-[var(--admin-text-muted)]">{o.items?.length||0} items</td>
                  <td className="text-[var(--admin-text)] font-bold whitespace-nowrap">{fmt(o.total)}</td>
                  <td className="whitespace-nowrap"><Badge status={o.status}/></td>
                  <td className="text-[var(--admin-text-muted)] whitespace-nowrap text-xs">{new Date(o.date).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'2-digit'})}</td>
                  <td className="whitespace-nowrap">
                    <div className="flex items-center gap-1 text-[var(--admin-accent)] text-xs font-semibold">Manage <ChevronRight size={13} strokeWidth={2}/></div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length===0 && <div className="text-center text-[var(--admin-text-muted)] py-14 text-[13px]">No orders found.</div>}
        </div>
      </div>

      {/* Drawer */}
      {selectedOrder && (
        <div className="admin-overlay"
          onClick={e=>{if(e.target===e.currentTarget)setSelectedOrder(null);}}>
          <div className="admin-drawer max-w-[460px] p-5 sm:p-7 shadow-[-8px_0_40px_rgba(0,0,0,0.3)]">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="text-[var(--admin-text)] text-lg font-extrabold tracking-tight">{selectedOrder.orderId}</div>
                <div className="text-[var(--admin-text-muted)] text-xs mt-0.5">{new Date(selectedOrder.date).toLocaleDateString('en-IN',{day:'2-digit',month:'long',year:'numeric'})}</div>
              </div>
              <button onClick={()=>setSelectedOrder(null)} className="admin-btn-secondary w-8.5 h-8.5 p-0 flex items-center justify-center"><X size={16}/></button>
            </div>

            {/* Current status */}
            <div className="flex items-center justify-between bg-[var(--admin-bg-elevated)] border border-[var(--admin-border)] rounded-xl py-3 px-4 mb-4">
              <span className="text-[var(--admin-text-muted)] text-xs font-semibold">Current Status</span>
              <Badge status={selectedOrder.status}/>
            </div>

            {[
              { label:'CUSTOMER', content: (
                <>
                  <div className="text-[var(--admin-text)] text-xs font-semibold">{selectedOrder.userEmail}</div>
                  <div className="text-[var(--admin-text-sub)] text-xs mt-1">{selectedOrder.address?.fullName} · {selectedOrder.address?.phone}</div>
                  <div className="text-[var(--admin-text-muted)] text-[11px] mt-0.5">{selectedOrder.address?.addressLine1}, {selectedOrder.address?.city}, {selectedOrder.address?.state} {selectedOrder.address?.pincode}</div>
                </>
              )},
              { label:`ITEMS (${selectedOrder.items?.length||0})`, content:(
                <div>
                  {(selectedOrder.items||[]).map((item,i)=>(
                    <div key={i} className="flex items-center gap-2.5 mb-2.5">
                      <img src={item.image} alt={item.name} className="w-11 h-11 object-cover rounded-lg bg-[var(--admin-bg-elevated)] flex-shrink-0" onError={e=>{e.target.style.display='none'}}/>
                      <div className="flex-1 min-w-0">
                        <div className="text-[var(--admin-text)] text-xs font-semibold truncate">{item.name}</div>
                        <div className="text-[var(--admin-text-muted)] text-[11px]">Size: {item.size} · Qty: {item.quantity}</div>
                      </div>
                      <div className="text-[var(--admin-accent)] font-bold text-xs flex-shrink-0">₹{(item.salePrice||item.price)?.toLocaleString('en-IN')}</div>
                    </div>
                  ))}
                  <div className="border-t border-[var(--admin-border)] mt-1 pt-2.5 flex justify-between">
                    <span className="text-[var(--admin-text-muted)] text-xs">Order Total</span>
                    <span className="text-[var(--admin-text)] font-extrabold text-sm">{fmt(selectedOrder.total)}</span>
                  </div>
                </div>
              )},
            ].map(({ label, content }) => (
              <div key={label} className="bg-[var(--admin-bg-elevated)] border border-[var(--admin-border)] rounded-xl py-3.5 px-4 mb-3">
                <div className="text-[var(--admin-text-muted)] text-[10px] font-bold tracking-widest mb-2.5">{label}</div>
                {content}
              </div>
            ))}

            {/* Update Status */}
            {(NEXT_STATUSES[selectedOrder.status]||[]).length>0 && (
              <div className="bg-[var(--admin-bg-elevated)] border border-[var(--admin-border)] rounded-xl p-4">
                <div className="text-[var(--admin-text-muted)] text-[10px] font-bold tracking-widest mb-3">UPDATE STATUS</div>
                <select value={statusSelect} onChange={e=>setStatusSelect(e.target.value)}
                  className="admin-select w-full mb-2.5">
                  {(NEXT_STATUSES[selectedOrder.status]||[]).map(s=><option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
                </select>
                <input type="text" placeholder="AWB / Tracking number (optional)" value={trackingInput} onChange={e=>setTrackingInput(e.target.value)}
                  className="admin-input mb-3.5"/>
                <button onClick={()=>{ updateOrderStatus(selectedOrder.orderId, statusSelect, trackingInput); setSelectedOrder(null); }}
                  className="admin-btn admin-btn-primary w-full py-3 text-sm font-bold">
                  Update to {statusSelect?.replace(/_/g,' ')} <ArrowRight size={16} strokeWidth={2}/>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminOrders;
