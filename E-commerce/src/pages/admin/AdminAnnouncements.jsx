// src/pages/admin/AdminAnnouncements.jsx
import { useState, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { useShop } from '../../context/ShopContext';
import { useAdminAuth, getTokens } from '../../context/AdminAuthContext';
import { Megaphone, Gift, Package, Star, Send, CheckCircle, Clock } from 'lucide-react';

const TYPE_OPTIONS = [
  { value:'general', label:'General',       Icon:Megaphone, color:'#3b82f6' },
  { value:'offer',   label:'Offer / Promo', Icon:Gift,      color:'#111111' },
  { value:'order',   label:'Order Update',  Icon:Package,   color:'#f59e0b' },
  { value:'points',  label:'Loyalty Points',Icon:Star,      color:'#8b5cf6' },
];
const AUDIENCE_OPTIONS = [
  { value:'all',   label:'Everyone (all users & guests)' },
  { value:'guest', label:'Guests only (not logged in)' },
];

const AdminAnnouncements = () => {
  const { addNotification, allNotifications = [], announcements = [], updateAnnouncement, createAnnouncement, loadCatalogData } = useShop();
  const { theme } = useAdminAuth();
  const t = getTokens(theme);
  const [form, setForm] = useState({ title:'', message:'', type:'general', audience:'all', startDate:'', endDate:'' });
  const [sent, setSent] = useState(false);

  // Storefront Announcement Bar State
  const storefrontAnn = announcements[0] || null;
  const [storefrontForm, setStorefrontForm] = useState({ text: '', isActive: false });
  const [savingStorefront, setSavingStorefront] = useState(false);

  useEffect(() => {
    if (loadCatalogData) loadCatalogData();
  }, []);

  useEffect(() => {
    if (storefrontAnn) {
      setStorefrontForm({
        text: storefrontAnn.text || '',
        isActive: !!storefrontAnn.isActive
      });
    }
  }, [storefrontAnn]);

  const handleSaveStorefront = async (e) => {
    e.preventDefault();
    setSavingStorefront(true);
    if (storefrontAnn) {
      await updateAnnouncement(storefrontAnn.id, {
        text: storefrontForm.text,
        isActive: storefrontForm.isActive
      });
    } else {
      await createAnnouncement({
        text: storefrontForm.text,
        isActive: storefrontForm.isActive
      });
    }
    setSavingStorefront(false);
  };

  // Refactored to use standard CSS classes and variables

  const handleSend = e => {
    e.preventDefault();
    if (!form.title || !form.message) return;
    addNotification({ title:form.title, message:form.message, type:form.type, userEmail:form.audience, startDate:form.startDate, endDate:form.endDate });
    setSent(true);
    setTimeout(()=>setSent(false), 3000);
    setForm({ title:'', message:'', type:'general', audience:'all', startDate:'', endDate:'' });
  };

  const activeType = TYPE_OPTIONS.find(t2=>t2.value===form.type);
  const recentBroadcasts = [...allNotifications]
    .filter(n=>n.userEmail==='all'||n.userEmail==='guest')
    .sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,10);

  return (
    <AdminLayout>
      <div className="admin-container max-w-[800px]">
        <div className="admin-header">
          <div className="admin-header-row">
            <div className="admin-header-indicator" />
            <h1 className="admin-header-title">Announcements</h1>
          </div>
          <p className="admin-header-subtitle">Broadcast notifications to all users or specific audiences</p>
        </div>

        {/* Storefront Announcement Bar Settings */}
        <div className="admin-card p-5 sm:p-8 mb-7 shadow-[0_24px_64px_rgba(0,0,0,0.04)] border border-primary-100/10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-[42px] h-[42px] rounded-xl border flex items-center justify-center flex-shrink-0"
                style={{ background: `${t.accent}18`, borderColor: `${t.accent}28` }}>
                <Megaphone size={19} color={t.accent} strokeWidth={1.75}/>
              </div>
              <div>
                <div className="text-[var(--admin-text)] font-extrabold text-[17px] tracking-tight">Storefront Announcement Bar</div>
                <div className="text-[var(--admin-text-muted)] text-xs mt-0.5">Toggle and edit the top scrolling announcement marquee</div>
              </div>
            </div>
            {/* Elegant Toggle Switch */}
            <div className="flex items-center gap-2">
              <span className="text-[var(--admin-text-muted)] text-xs font-semibold select-none">
                {storefrontForm.isActive ? 'Active' : 'Disabled'}
              </span>
              <button
                type="button"
                onClick={() => setStorefrontForm(p => ({ ...p, isActive: !p.isActive }))}
                className={`w-11 h-6 rounded-full p-1 transition-colors duration-300 flex items-center cursor-pointer border-none outline-none ${
                  storefrontForm.isActive ? 'bg-emerald-500' : 'bg-neutral-600'
                }`}
                aria-label="Toggle Announcement Bar"
              >
                <div className={`bg-white w-4 h-4 rounded-full shadow-sm transition-transform duration-300 transform ${
                  storefrontForm.isActive ? 'translate-x-5' : 'translate-x-0'
                }`} />
              </button>
            </div>
          </div>

          <form onSubmit={handleSaveStorefront} className="flex flex-col gap-4">
            <div>
              <label className="text-[var(--admin-text-muted)] text-[12px] font-medium block mb-1.5">Announcement Text</label>
              <textarea
                value={storefrontForm.text}
                onChange={e => setStorefrontForm(p => ({ ...p, text: e.target.value }))}
                required
                rows={2}
                className="admin-input resize-none"
                placeholder="e.g. 🔥 Summer Sale is Live! Get 10% off with coupon code TREND10. Free shipping above ₹999!"
              />
            </div>

            <div className="flex justify-end mt-1">
              <button
                type="submit"
                disabled={savingStorefront}
                className="px-6 py-2.5 rounded-xl border-none text-white font-bold text-xs cursor-pointer flex items-center gap-2 transition-all duration-300"
                style={{
                  background: 'var(--admin-gradient)',
                  opacity: savingStorefront ? 0.7 : 1,
                  cursor: savingStorefront ? 'not-allowed' : 'pointer'
                }}
              >
                {savingStorefront ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </form>
        </div>

        {/* Compose card */}
        <div className="admin-card p-5 sm:p-8 mb-7 shadow-[0_24px_64px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-[42px] h-[42px] rounded-xl border flex items-center justify-center flex-shrink-0"
              style={{ background: `${t.accent}18`, borderColor: `${t.accent}28` }}>
              <Send size={19} color={t.accent} strokeWidth={1.75}/>
            </div>
            <div>
              <div className="text-[var(--admin-text)] font-extrabold text-[17px] tracking-tight">Compose Announcement</div>
              <div className="text-[var(--admin-text-muted)] text-xs mt-0.5">Messages are delivered to users' notification center instantly</div>
            </div>
          </div>

          <form onSubmit={handleSend} className="flex flex-col gap-4">
            <div>
              <label className="text-[var(--admin-text-muted)] text-[12px] font-medium block mb-1.5">Title *</label>
              <input name="title" value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))} required className="admin-input" placeholder="e.g. Summer Sale is Live!"/>
            </div>
            <div>
              <label className="text-[var(--admin-text-muted)] text-[12px] font-medium block mb-1.5">Message *</label>
              <textarea name="message" value={form.message} onChange={e=>setForm(p=>({...p,message:e.target.value}))} required rows={4} className="admin-input resize-vertical" placeholder="Write your announcement here..."/>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Type selector */}
              <div>
                <label className="text-[var(--admin-text-muted)] text-[12px] font-medium block mb-1.5">Notification Type</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {TYPE_OPTIONS.map(opt => (
                    <button key={opt.value} type="button" onClick={()=>setForm(p=>({...p,type:opt.value}))}
                      className={`py-2.25 px-2.5 rounded-lg border text-[11px] cursor-pointer font-medium flex items-center gap-1.5 transition-all duration-200 ${form.type === opt.value ? 'font-bold' : ''}`}
                      style={{ borderColor: form.type===opt.value?opt.color:'var(--admin-border)', background:form.type===opt.value?`${opt.color}15`:'var(--admin-bg-elevated)', color:form.type===opt.value?opt.color:'var(--admin-text-muted)' }}>
                      <opt.Icon size={13} strokeWidth={1.75}/>{opt.label}
                    </button>
                  ))}
                </div>
              </div>
              {/* Audience */}
              <div>
                <label className="text-[var(--admin-text-muted)] text-[12px] font-medium block mb-1.5">Audience</label>
                <div className="flex flex-col gap-1.5">
                  {AUDIENCE_OPTIONS.map(opt => (
                    <button key={opt.value} type="button" onClick={()=>setForm(p=>({...p,audience:opt.value}))}
                      className={`py-2.25 px-3 rounded-lg border text-[11px] cursor-pointer text-left transition-all duration-200 ${form.audience === opt.value ? 'font-bold' : ''}`}
                      style={{ borderColor: form.audience===opt.value?'var(--admin-accent)':'var(--admin-border)', background:form.audience===opt.value?'rgba(120,120,120,0.1)':'var(--admin-bg-elevated)', color:form.audience===opt.value?'var(--admin-accent)':'var(--admin-text-muted)' }}>
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Schedule Dates */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[var(--admin-text-muted)] text-[12px] font-medium block mb-1.5">Start Date & Time (Optional)</label>
                <input
                  type="datetime-local"
                  name="startDate"
                  value={form.startDate}
                  onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="text-[var(--admin-text-muted)] text-[12px] font-medium block mb-1.5">End Date & Time (Optional)</label>
                <input
                  type="datetime-local"
                  name="endDate"
                  value={form.endDate}
                  onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))}
                  className="admin-input"
                />
              </div>
            </div>

            {/* Preview */}
            {(form.title||form.message) && (
              <div>
                <label className="text-[var(--admin-text-muted)] text-[12px] font-medium block mb-1.5">Preview</label>
                <div className="bg-[var(--admin-bg-elevated)] border rounded-xl p-3.5 flex gap-3"
                  style={{ borderColor: `${activeType?.color||'var(--admin-border)'}30` }}>
                  <div className="w-[38px] h-[38px] rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `${activeType?.color||'#3b82f6'}20` }}>
                    {activeType && <activeType.Icon size={17} color={activeType.color} strokeWidth={1.75}/>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[var(--admin-text)] text-xs font-bold">{form.title||'Title...'}</div>
                    <div className="text-[var(--admin-text-sub)] text-xs mt-0.75 leading-relaxed">{form.message||'Your message...'}</div>
                    <div className="text-[var(--admin-text-muted)] text-[10px] mt-1.5">Just now · {AUDIENCE_OPTIONS.find(a=>a.value===form.audience)?.label}</div>
                  </div>
                </div>
              </div>
            )}

            <button type="submit"
              className="w-full py-3.5 rounded-xl border-none text-white font-bold text-sm cursor-pointer flex items-center justify-center gap-2.5 transition-all duration-300"
              style={{ background: sent ? 'var(--admin-accent-green)' : 'var(--admin-gradient)', boxShadow: sent ? '0 4px 14px rgba(34, 197, 94, 0.4)' : '0 4px 14px rgba(0, 0, 0, 0.15)' }}>
              {sent ? <><CheckCircle size={18} strokeWidth={2}/> Sent successfully!</> : <><Send size={18} strokeWidth={1.75}/> Send Announcement</>}
            </button>
          </form>
        </div>

        {/* History */}
        <div>
          <div className="text-[var(--admin-text-muted)] text-[11px] font-bold tracking-widest uppercase mb-3.5">Recent Broadcasts</div>
          {recentBroadcasts.length===0
            ? <div className="admin-card text-center py-9 text-[13px]">No broadcasts sent yet.</div>
            : (
              <div className="flex flex-col gap-2.5">
                {recentBroadcasts.map(n => {
                  const typeInfo = TYPE_OPTIONS.find(tt=>tt.value===n.type);
                  return (
                    <div key={n.id} className="bg-[var(--admin-bg-surface)] border border-[var(--admin-border)] rounded-xl p-3.5 flex gap-3 items-start shadow-[var(--admin-shadow-card)]">
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: `${typeInfo?.color||'#3b82f6'}18` }}>
                        {typeInfo && <typeInfo.Icon size={15} color={typeInfo.color} strokeWidth={1.75}/>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[var(--admin-text)] text-xs font-bold">{n.title}</div>
                        <div className="text-[var(--admin-text-sub)] text-[11px] mt-0.75 leading-relaxed">{n.message}</div>
                        {(n.startDate || n.endDate) && (
                          <div className="flex flex-wrap gap-3 mt-1.5 text-[9px] text-[var(--admin-text-muted)]">
                            {n.startDate && <span>Starts: {new Date(n.startDate).toLocaleString('en-IN', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' })}</span>}
                            {n.endDate && <span>Ends: {new Date(n.endDate).toLocaleString('en-IN', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' })}</span>}
                          </div>
                        )}
                      </div>
                      <div className="text-[var(--admin-text-muted)] text-[10px] whitespace-nowrap flex-shrink-0 flex items-center gap-1">
                        <Clock size={10} strokeWidth={2}/>{new Date(n.date).toLocaleDateString('en-IN',{day:'2-digit',month:'short'})}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminAnnouncements;
