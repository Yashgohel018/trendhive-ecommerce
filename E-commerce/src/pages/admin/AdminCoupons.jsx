// src/pages/admin/AdminCoupons.jsx
import { useState, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { useShop } from '../../context/ShopContext';
import { useAdminAuth, getTokens } from '../../context/AdminAuthContext';
import { Plus, X, Check, Tag, ToggleLeft, ToggleRight } from 'lucide-react';

const EMPTY_FORM = { code:'', type:'PERCENTAGE', discountValue:'', minOrderAmount:'' };

const AdminCoupons = () => {
  const { coupons = [], addCoupon, toggleCoupon, allOrders = [], loadCatalogData, loadAdminOrders } = useShop();
  const { theme } = useAdminAuth();
  const t = getTokens(theme);

  useEffect(() => {
    if (loadCatalogData) loadCatalogData();
    if (loadAdminOrders) loadAdminOrders();
  }, []);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);

  // Refactored to use standard CSS classes and variables

  const getCouponMetrics = (code) => {
    const ordersWithCoupon = allOrders.filter(o => o.couponCode?.toUpperCase() === code.toUpperCase());
    const uses = ordersWithCoupon.length;
    const totalRevenue = ordersWithCoupon.reduce((sum, o) => sum + o.total, 0);
    const totalSaved = ordersWithCoupon.reduce((sum, o) => {
      const originalTotal = o.items.reduce((s, item) => s + (item.price * item.quantity), 0);
      return sum + Math.max(0, originalTotal - o.total);
    }, 0);
    return { uses, totalSaved, totalRevenue };
  };

  const handleSubmit = e => {
    e.preventDefault();
    if (!form.code || !form.discountValue) return;
    const ok = addCoupon(form);
    if (ok) { setForm(EMPTY_FORM); setShowForm(false); }
  };

  const activeCoupons = coupons.filter(c=>c.isActive);
  const inactiveCoupons = coupons.filter(c=>!c.isActive);

  const CouponRow = ({ coupon }) => {
    const metrics = getCouponMetrics(coupon.code);
    return (
      <div className="bg-[var(--admin-bg-surface)] border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-4 shadow-[var(--admin-shadow-card)] transition-all duration-200"
        style={{ borderColor: coupon.isActive ? 'rgba(34, 197, 94, 0.25)' : 'var(--admin-border)' }}>
        
        {/* Code Tag & Title info */}
        <div className="flex items-center gap-3.5 flex-1 min-w-0">
          <div className="border border-dashed rounded-lg py-2 px-3 font-mono font-extrabold text-sm tracking-widest flex-shrink-0 min-w-[110px] text-center flex items-center justify-center gap-1.5"
            style={{ background: coupon.isActive ? 'rgba(34, 197, 94, 0.07)' : 'var(--admin-bg-elevated)', borderColor: coupon.isActive ? 'rgba(34, 197, 94, 0.35)' : 'var(--admin-border)', color: coupon.isActive ? 'var(--admin-accent-green)' : 'var(--admin-text-muted)' }}>
            <Tag size={13} strokeWidth={2}/> {coupon.code}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[var(--admin-text)] text-sm font-bold">{coupon.type==='PERCENTAGE'?`${coupon.discountValue}% off`:`₹${coupon.discountValue} flat off`}</div>
            <div className="text-[var(--admin-text-muted)] text-[11px] mt-0.75">{coupon.minOrderAmount>0?`Min order ₹${coupon.minOrderAmount}`:'No minimum'} · {coupon.type}</div>
          </div>
        </div>

        {/* Divider for mobile */}
        <div className="h-px bg-[var(--admin-border)] w-full sm:hidden" />

        {/* Bottom row containing metrics, status, button */}
        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
          {/* Performance & ROI Metrics Column */}
          <div className="flex gap-4 text-xs">
            <div className="text-center min-w-[40px]">
              <span className="block text-[var(--admin-text-muted)] text-[9px] font-bold uppercase">Uses</span>
              <span className="text-[var(--admin-text)] font-bold">{metrics.uses}</span>
            </div>
            <div className="text-center min-w-[50px]">
              <span className="block text-[var(--admin-text-muted)] text-[9px] font-bold uppercase">Saved</span>
              <span className="text-[var(--admin-accent-green)] font-bold">₹{metrics.totalSaved.toLocaleString('en-IN')}</span>
            </div>
            <div className="text-center min-w-[60px]">
              <span className="block text-[var(--admin-text-muted)] text-[9px] font-bold uppercase">Revenue</span>
              <span className="text-[var(--admin-text)] font-bold">₹{metrics.totalRevenue.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className={`py-1 px-2.5 rounded-full text-[10px] font-semibold flex items-center gap-1 whitespace-nowrap ${coupon.isActive ? 'bg-green-500/10 text-green-500' : 'bg-gray-500/10 text-[var(--admin-text-muted)]'}`}>
              {coupon.isActive?<Check size={11} strokeWidth={2.5}/>:<X size={11} strokeWidth={2.5}/>}
              {coupon.isActive?'Active':'Disabled'}
            </div>
            <button onClick={()=>toggleCoupon(coupon.code)} className="admin-btn admin-btn-secondary text-[11px] !py-1.5 !px-2.5"
              style={{ color: coupon.isActive ? 'var(--admin-accent-red)' : 'var(--admin-accent-green)' }}>
              {coupon.isActive?<><ToggleLeft size={13} strokeWidth={2}/> Disable</>:<><ToggleRight size={13} strokeWidth={2}/> Enable</>}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <AdminLayout>
      <div className="admin-container max-w-[900px]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
          <div>
            <div className="admin-header-row">
              <div className="admin-header-indicator" />
              <h1 className="admin-header-title">Coupons</h1>
            </div>
            <p className="admin-header-subtitle">{coupons.length} codes — {activeCoupons.length} active</p>
          </div>
          <button onClick={()=>setShowForm(v=>!v)} className={`w-full sm:w-auto admin-btn !py-2.5 !px-5 font-bold ${showForm ? 'admin-btn-secondary' : 'admin-btn-primary'}`}>
            {showForm?<><X size={15}/> Close</>:<><Plus size={15} strokeWidth={2.5}/> New Coupon</>}
          </button>
        </div>

        {/* Create form */}
        {showForm && (
          <div className="admin-card p-5 sm:p-7 mb-7">
            <h3 className="text-[var(--admin-text)] font-extrabold text-base m-0 mb-5 tracking-tight">Create New Coupon</h3>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div><label className="text-[var(--admin-text-muted)] text-[12px] font-medium block mb-1.5">Coupon Code *</label><input name="code" value={form.code} onChange={e=>setForm(p=>({...p,code:e.target.value}))} required className="admin-input uppercase" placeholder="e.g. SAVE20"/></div>
                <div><label className="text-[var(--admin-text-muted)] text-[12px] font-medium block mb-1.5">Discount Type</label>
                  <select name="type" value={form.type} onChange={e=>setForm(p=>({...p,type:e.target.value}))} className="admin-select w-full">
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FLAT">Flat Amount (₹)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div><label className="text-[var(--admin-text-muted)] text-[12px] font-medium block mb-1.5">Discount Value *</label><input name="discountValue" type="number" value={form.discountValue} onChange={e=>setForm(p=>({...p,discountValue:e.target.value}))} required min={1} className="admin-input" placeholder={form.type==='PERCENTAGE'?'10 (for 10%)':'200 (for ₹200 off)'}/></div>
                <div><label className="text-[var(--admin-text-muted)] text-[12px] font-medium block mb-1.5">Min Order Amount (₹)</label><input name="minOrderAmount" type="number" value={form.minOrderAmount} onChange={e=>setForm(p=>({...p,minOrderAmount:e.target.value}))} min={0} className="admin-input" placeholder="0 (no minimum)"/></div>
              </div>
              <div className="flex gap-2.5">
                <button type="button" onClick={()=>setShowForm(false)} className="admin-btn admin-btn-secondary flex-1 py-3 font-semibold">Cancel</button>
                <button type="submit" className="admin-btn admin-btn-primary flex-[2] py-3 font-bold">Create Coupon</button>
              </div>
            </form>
          </div>
        )}

        {/* Active */}
        <div className="mb-6">
          <div className="text-[var(--admin-text-muted)] text-[11px] font-bold tracking-widest uppercase mb-3">Active Codes ({activeCoupons.length})</div>
          {activeCoupons.length===0
            ? <div className="admin-card text-center py-9 text-[13px]">No active coupons. Create one above.</div>
            : <div className="flex flex-col gap-2.5">{activeCoupons.map(c=><CouponRow key={c.code} coupon={c}/>)}</div>
          }
        </div>

        {/* Disabled */}
        {inactiveCoupons.length>0 && (
          <div>
            <div className="text-[var(--admin-text-muted)] text-[11px] font-bold tracking-widest uppercase mb-3">Disabled Codes ({inactiveCoupons.length})</div>
            <div className="flex flex-col gap-2.5">{inactiveCoupons.map(c=><CouponRow key={c.code} coupon={c}/>)}</div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminCoupons;
