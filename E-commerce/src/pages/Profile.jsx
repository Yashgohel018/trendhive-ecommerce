// src/pages/Profile.jsx
import { useState } from 'react';
import { useShop } from '../context/ShopContext';
import ScratchCardGame from '../components/profile/ScratchCardGame';
import {
  User, MapPin, Award, Share2, Plus, Edit2, Trash2,
  Copy, Check, ChevronRight, Bell, Lock, Gift, Star
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const Profile = () => {
  const {
    currentUser, updateProfile, addAddress, updateAddress, deleteAddress, buyScratchCard, addCoupon
  } = useShop();

  const [activeTab, setActiveTab] = useState('details'); // details, loyalty, refer

  // Profile edit states
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');

  // Address modal states
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [addressForm, setAddressForm] = useState({
    fullName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    addressType: 'Home',
    isDefault: false
  });

  // Scratch Card states
  const [hasScratchCard, setHasScratchCard] = useState(false);
  const [scratchCardId, setScratchCardId] = useState(0);

  const handleBuyScratchCard = async () => {
    const success = await buyScratchCard();
    if (success) {
      setHasScratchCard(true);
      setScratchCardId(prev => prev + 1);
    }
  };

  const handleRequestNewCard = async () => {
    const success = await buyScratchCard();
    if (success) {
      setScratchCardId(prev => prev + 1);
    }
  };

  const handleRewardUnlocked = (coupon) => {
    addCoupon({
      code: coupon.code,
      type: coupon.type,
      discountValue: coupon.discountValue,
      minOrderAmount: 0,
      isActive: true
    });
  };

  if (!currentUser) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 bg-dark-50/10">
        <div className="w-20 h-20 rounded-full bg-dark-100 flex items-center justify-center mb-6">
          <User size={36} className="text-dark-300" />
        </div>
        <h2 className="font-display text-xl font-bold text-dark-900 mb-2">Please Log In</h2>
        <p className="text-dark-500 mb-6 max-w-xs text-sm">
          You must be signed in to view and manage your profile and dashboard.
        </p>
        <a href="/login" className="px-6 py-2.5 bg-dark-950 hover:bg-dark-800 text-white rounded-xl text-xs font-bold tracking-wider uppercase transition-all shadow-sm">
          Sign In Now
        </a>
      </div>
    );
  }

  // Handle profile edit submission
  const handleProfileSubmit = (e) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) {
      toast.error('Name and Phone are required');
      return;
    }
    const success = updateProfile({ fullName: fullName.trim(), phone: phone.trim() });
    if (success) {
      setIsEditingProfile(false);
      toast.success('Profile updated successfully!');
    }
  };

  // Open address modal for creating/editing
  const openAddressModal = (address = null) => {
    if (address) {
      setEditingAddressId(address.id);
      setAddressForm({ ...address });
    } else {
      setEditingAddressId(null);
      setAddressForm({
        fullName: currentUser.fullName,
        phone: currentUser.phone,
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        pincode: '',
        addressType: 'Home',
        isDefault: false
      });
    }
    setIsAddressModalOpen(true);
  };

  // Address modal form submission
  const handleAddressSubmit = (e) => {
    e.preventDefault();
    if (!addressForm.fullName || !addressForm.phone || !addressForm.addressLine1 || !addressForm.city || !addressForm.state || !addressForm.pincode) {
      toast.error('Please fill in all required fields.');
      return;
    }

    if (editingAddressId) {
      updateAddress(editingAddressId, addressForm);
    } else {
      addAddress(addressForm);
    }
    setIsAddressModalOpen(false);
  };

  // Copy referral code to clipboard
  const handleCopyReferral = () => {
    navigator.clipboard.writeText(currentUser.referralCode);
    toast.success('Referral code copied to clipboard!');
  };

  // Loyalty calculations
  const loyaltyPoints = currentUser.loyaltyPoints || 0;
  const pointsHistory = currentUser.pointsHistory || [];

  // Calculate tier
  const getTierInfo = (pts) => {
    if (pts >= 50000) return { name: 'Platinum', class: 'from-slate-700 to-slate-900 text-white', color: 'text-slate-400', nextTier: null, pointsNeeded: 0, percent: 100, bonus: '15% points bonus', perk: 'Free Express Shipping + Priority Customer Support + Early Campaign Access' };
    if (pts >= 20000) return { name: 'Gold', class: 'from-amber-400 via-yellow-500 to-amber-600 text-white', color: 'text-amber-300', nextTier: 'Platinum', pointsNeeded: 50000 - pts, percent: Math.min(100, (pts - 20000) / 30000 * 100), bonus: '10% points bonus', perk: 'Free Express Shipping + Birthday Bonus Perks' };
    if (pts >= 5000) return { name: 'Silver', class: 'from-slate-300 via-slate-400 to-slate-500 text-white', color: 'text-slate-200', nextTier: 'Gold', pointsNeeded: 20000 - pts, percent: Math.min(100, (pts - 5000) / 15000 * 100), bonus: '5% points bonus', perk: 'Exclusive Member Discounts' };
    return { name: 'Bronze', class: 'from-orange-700 to-orange-950 text-white', color: 'text-orange-400', nextTier: 'Silver', pointsNeeded: 5000 - pts, percent: Math.min(100, pts / 5000 * 100), bonus: 'Base Points Rate', perk: 'Basic Member Reward Benefits' };
  };

  const tier = getTierInfo(loyaltyPoints);

  return (
    <div className="min-h-screen bg-dark-50/30 py-10 font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Banner Section */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-dark-100/80 mb-8 flex flex-col md:flex-row items-center gap-6 justify-between">
          <div className="flex items-center gap-4">
            {currentUser.avatar ? (
              <img
                src={currentUser.avatar}
                alt="Profile"
                className="w-16 h-16 rounded-full object-cover border border-dark-200 shadow-sm"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-primary-600 to-primary-800 flex items-center justify-center text-xl font-bold text-white shadow-sm">
                {currentUser.fullName.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-dark-950">
                {currentUser.fullName}
              </h1>
              <p className="text-dark-400 text-xs sm:text-sm">{currentUser.email}</p>
              {currentUser.isGoogleUser && (
                <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                  Google Verified
                </span>
              )}
            </div>
          </div>

          {/* Quick Stats Summary */}
          <div className="flex items-center gap-6 divide-x divide-dark-100">
            <div className="text-center md:text-left">
              <span className="block text-[10px] font-bold text-dark-400 uppercase tracking-widest mb-0.5">Points Balance</span>
              <span className="text-lg font-bold text-dark-950 flex items-center justify-center md:justify-start gap-1">
                <Star size={16} className="text-amber-500 fill-amber-500" />
                {loyaltyPoints}
              </span>
            </div>
            <div className="pl-6 text-center md:text-left">
              <span className="block text-[10px] font-bold text-dark-400 uppercase tracking-widest mb-0.5">Loyalty Tier</span>
              <span className="inline-flex items-center text-sm font-bold bg-dark-950 text-white px-2.5 py-0.5 rounded-full shadow-sm">
                {tier.name}
              </span>
            </div>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

          {/* Sidebar Tabs Selector */}
          <div className="lg:col-span-1 flex flex-row lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-hide">
            <button
              onClick={() => setActiveTab('details')}
              className={`flex-1 lg:flex-initial py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center lg:justify-start gap-2.5 transition-all ${activeTab === 'details'
                ? 'bg-dark-950 text-white shadow-md'
                : 'bg-white hover:bg-dark-50 text-dark-600 hover:text-dark-900 border border-dark-100/50'
                }`}
            >
              <User size={16} />
              Details & Addresses
            </button>
            <button
              onClick={() => setActiveTab('loyalty')}
              className={`flex-1 lg:flex-initial py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center lg:justify-start gap-2.5 transition-all ${activeTab === 'loyalty'
                ? 'bg-dark-950 text-white shadow-md'
                : 'bg-white hover:bg-dark-50 text-dark-600 hover:text-dark-900 border border-dark-100/50'
                }`}
            >
              <Award size={16} />
              Loyalty & Tiers
            </button>
            <button
              onClick={() => setActiveTab('refer')}
              className={`flex-1 lg:flex-initial py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center lg:justify-start gap-2.5 transition-all ${activeTab === 'refer'
                ? 'bg-dark-950 text-white shadow-md'
                : 'bg-white hover:bg-dark-50 text-dark-600 hover:text-dark-900 border border-dark-100/50'
                }`}
            >
              <Share2 size={16} />
              Refer & Earn
            </button>
          </div>

          {/* Active Tab Screen Panel */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-3xl shadow-sm border border-dark-100/80 p-6 sm:p-8 min-h-[50vh]">

              {/* ── DETAILS & ADDRESSES TAB ──────────────────────────────── */}
              {activeTab === 'details' && (
                <div className="space-y-8 animate-fade-in">

                  {/* Profile Edit Form Section */}
                  <div>
                    <div className="flex items-center justify-between border-b border-dark-100 pb-4 mb-5">
                      <h2 className="text-lg font-bold text-dark-950 flex items-center gap-2">
                        <User size={18} className="text-dark-700" />
                        Personal Information
                      </h2>
                      {!isEditingProfile && (
                        <button
                          onClick={() => {
                            setFullName(currentUser.fullName);
                            setPhone(currentUser.phone);
                            setIsEditingProfile(true);
                          }}
                          className="text-xs font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1 transition-colors"
                        >
                          <Edit2 size={13} />
                          Edit Details
                        </button>
                      )}
                    </div>

                    {isEditingProfile ? (
                      <form onSubmit={handleProfileSubmit} className="space-y-4 max-w-md">
                        <div className="grid grid-cols-1 gap-4">
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-1.5">Full Name</label>
                            <input
                              type="text"
                              required
                              value={fullName}
                              onChange={(e) => setFullName(e.target.value)}
                              className="w-full px-3 py-2 border border-dark-200 rounded-lg text-sm bg-white text-dark-900 focus:outline-none focus:ring-2 focus:ring-primary-400"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-1.5">Phone Number</label>
                            <input
                              type="tel"
                              required
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              className="w-full px-3 py-2 border border-dark-200 rounded-lg text-sm bg-white text-dark-900 focus:outline-none focus:ring-2 focus:ring-primary-400"
                            />
                          </div>
                        </div>
                        <div className="flex gap-2.5">
                          <button
                            type="submit"
                            className="px-4 py-2 bg-dark-950 text-white rounded-xl text-xs font-bold hover:bg-dark-800 transition-colors shadow-sm"
                          >
                            Save Changes
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsEditingProfile(false)}
                            className="px-4 py-2 border border-dark-200 text-dark-600 rounded-xl text-xs font-bold hover:bg-dark-50 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8 max-w-2xl text-sm">
                        <div>
                          <span className="block text-[10px] font-bold text-dark-400 uppercase tracking-wider mb-0.5">Full Name</span>
                          <span className="font-bold text-dark-800">{currentUser.fullName}</span>
                        </div>
                        <div>
                          <span className="block text-[10px] font-bold text-dark-400 uppercase tracking-wider mb-0.5">Phone Number</span>
                          <span className="font-bold text-dark-800">{currentUser.phone}</span>
                        </div>
                        <div>
                          <span className="block text-[10px] font-bold text-dark-400 uppercase tracking-wider mb-0.5">Email Address</span>
                          <span className="font-bold text-dark-800">{currentUser.email}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Address Book Manager */}
                  <div>
                    <div className="flex items-center justify-between border-b border-dark-100 pb-4 mb-5">
                      <h2 className="text-lg font-bold text-dark-950 flex items-center gap-2">
                        <MapPin size={18} className="text-dark-700" />
                        Saved Addresses
                      </h2>
                      <button
                        onClick={() => openAddressModal()}
                        className="text-xs font-bold bg-dark-950 text-white hover:bg-dark-800 px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors shadow-sm"
                      >
                        <Plus size={13} />
                        Add New
                      </button>
                    </div>

                    {(currentUser.addresses || []).length === 0 ? (
                      <div className="text-center py-8 bg-dark-50/20 rounded-2xl border border-dashed border-dark-200">
                        <MapPin size={28} className="text-dark-300 mx-auto mb-2" />
                        <p className="text-xs font-semibold text-dark-500">No saved addresses found.</p>
                        <button
                          onClick={() => openAddressModal()}
                          className="text-[10px] text-primary-600 hover:text-primary-700 underline font-bold mt-1"
                        >
                          Create one now
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {(currentUser.addresses || []).map((addr) => (
                          <div
                            key={addr.id}
                            className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${addr.isDefault
                              ? 'border-primary-300 bg-primary-50/10 shadow-sm'
                              : 'border-dark-100 bg-white hover:border-dark-200'
                              }`}
                          >
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-xs font-bold text-dark-800">{addr.fullName}</span>
                                <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 bg-dark-100 text-dark-600 rounded">
                                  {addr.addressType}
                                </span>
                                {addr.isDefault && (
                                  <span className="text-[9px] font-bold text-primary-700 bg-primary-100/70 px-1.5 py-0.5 rounded">
                                    Default
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-dark-600 leading-normal mb-1">{addr.addressLine1}</p>
                              {addr.addressLine2 && <p className="text-xs text-dark-600 leading-normal mb-1">{addr.addressLine2}</p>}
                              <p className="text-xs text-dark-600 leading-normal mb-2">
                                {addr.city}, {addr.state} - <span className="font-semibold">{addr.pincode}</span>
                              </p>
                              <p className="text-xs text-dark-500 font-semibold mb-3">Phone: {addr.phone}</p>
                            </div>

                            <div className="flex items-center gap-3 border-t border-dark-100/60 pt-3">
                              <button
                                onClick={() => openAddressModal(addr)}
                                className="text-xs font-bold text-dark-500 hover:text-dark-900 flex items-center gap-0.5 transition-colors"
                              >
                                <Edit2 size={11} />
                                Edit
                              </button>
                              <button
                                onClick={() => deleteAddress(addr.id)}
                                className="text-xs font-bold text-red-500 hover:text-red-700 flex items-center gap-0.5 transition-colors"
                              >
                                <Trash2 size={11} />
                                Delete
                              </button>
                              {!addr.isDefault && (
                                <button
                                  onClick={() => updateAddress(addr.id, { isDefault: true })}
                                  className="text-[10px] font-bold text-primary-600 hover:text-primary-700 ml-auto transition-colors"
                                >
                                  Set as Default
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              )}

              {/* ── LOYALTY & TIERS TAB ──────────────────────────────────── */}
              {activeTab === 'loyalty' && (
                <div className="space-y-8 animate-fade-in">

                  {/* Visual Premium Loyalty Card */}
                  <div>
                    <h2 className="text-lg font-bold text-dark-950 border-b border-dark-100 pb-4 mb-5 flex items-center gap-2">
                      <Award size={18} className="text-dark-700" />
                      TrendHive Member Club
                    </h2>

                    {/* HSL Gradient Glassmorphic Loyalty Card */}
                    <div className={`w-full max-w-md mx-auto aspect-[1.586/1] bg-gradient-to-br ${tier.class} rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-xl relative overflow-hidden select-none`}>
                      {/* Logo & Chip */}
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="font-display font-extrabold text-lg tracking-wider text-white">Trend<span className="text-neutral-300">Hive</span></span>
                          <span className="block text-[8px] font-bold text-white/50 tracking-widest uppercase">Rewards Club</span>
                        </div>
                        {/* Chip design element */}
                        <div className="w-9 h-7 bg-amber-200/40 backdrop-blur-sm rounded-lg border border-white/20 flex flex-col p-1 gap-1">
                          <div className="w-full h-1 bg-white/20 rounded" />
                          <div className="w-1/2 h-1 bg-white/20 rounded" />
                        </div>
                      </div>

                      {/* Points Balance display */}
                      <div className="my-2">
                        <span className="text-[10px] font-bold text-white/60 uppercase tracking-widest">Points Balance</span>
                        <div className="flex items-baseline gap-2">
                          <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">{loyaltyPoints}</span>
                          <span className="text-xs font-bold text-neutral-300">PTS</span>
                        </div>
                        <span className="text-[10px] font-semibold text-white/80">
                          Equivalent value: ₹{(loyaltyPoints * 0.10).toFixed(2)}
                        </span>
                      </div>

                      {/* User details & Tier stamp */}
                      <div className="flex justify-between items-end">
                        <div>
                          <span className="block text-[8px] font-bold text-white/50 uppercase tracking-widest">Member Name</span>
                          <span className="text-xs sm:text-sm font-bold text-white tracking-wide uppercase">{currentUser.fullName}</span>
                        </div>
                        <div className="text-right">
                          <span className="block text-[8px] font-bold text-white/50 uppercase tracking-widest">Membership Tier</span>
                          <span className={`text-xs font-extrabold uppercase px-3 py-1 bg-white/10 backdrop-blur-md rounded-full border border-white/20 inline-block shadow-sm ${tier.color}`}>
                            {tier.name}
                          </span>
                        </div>
                      </div>

                      {/* Subtle circular decoration pattern */}
                      <div className="absolute -right-10 -bottom-10 w-40 h-40 rounded-full bg-white/5 border border-white/5 pointer-events-none" />
                    </div>
                  </div>

                  {/* Tier progression details */}
                  <div className="p-5 bg-dark-50/40 border border-dark-100 rounded-2xl max-w-2xl mx-auto">
                    <div className="flex justify-between text-xs font-bold text-dark-700 mb-1.5">
                      <span>Tier Progress ({tier.name})</span>
                      {tier.nextTier ? (
                        <span>{tier.pointsNeeded.toLocaleString()} pts to {tier.nextTier}</span>
                      ) : (
                        <span className="text-neutral-600">Max level attained!</span>
                      )}
                    </div>
                    <div className="w-full h-2.5 bg-dark-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-dark-950 transition-all duration-500"
                        style={{ width: `${tier.percent}%` }}
                      />
                    </div>

                    <div className="mt-4 space-y-1 text-xs">
                      <p className="font-bold text-dark-800">Current Perks: <span className="font-medium text-dark-600">{tier.perk}</span></p>
                      <p className="font-bold text-dark-800">Earning Rate: <span className="font-medium text-dark-600">{tier.bonus} on purchases</span></p>
                    </div>
                  </div>

                  {/* Gamified Scratch & Win Card */}
                  <div className="p-6 bg-white dark:bg-dark-900 border border-dark-100 dark:border-dark-800 rounded-3xl text-center max-w-2xl mx-auto shadow-sm">
                    <div className="max-w-md mx-auto">
                      <div className="w-12 h-12 rounded-full bg-primary-50 dark:bg-primary-950/20 text-primary-600 flex items-center justify-center mx-auto mb-3">
                        <Gift size={22} />
                      </div>
                      <h3 className="font-display text-base font-bold text-dark-950 dark:text-white mb-1">
                        Loyalty Scratch & Win Card
                      </h3>
                      <p className="text-xs text-dark-500 dark:text-dark-450 mb-6">
                        Spend 150 loyalty points to buy a scratch card and reveal premium discount coupons!
                      </p>

                      {hasScratchCard ? (
                        <ScratchCardGame
                          key={scratchCardId}
                          onRewardUnlocked={handleRewardUnlocked}
                          onRequestNewCard={handleRequestNewCard}
                        />
                      ) : (
                        <div className="py-8 border border-dashed border-dark-200 dark:border-dark-800 rounded-2xl bg-dark-50/20 dark:bg-dark-950/10">
                          <button
                            onClick={handleBuyScratchCard}
                            className="px-6 py-3 bg-dark-950 hover:bg-dark-850 dark:bg-white dark:hover:bg-dark-100 text-white dark:text-dark-950 rounded-xl text-xs font-bold tracking-wider uppercase transition-all shadow-md flex items-center justify-center gap-2 mx-auto"
                          >
                            Buy Scratch Card (150 pts)
                          </button>
                          <p className="text-[10px] text-dark-400 mt-2">
                            Current balance: {loyaltyPoints} points
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Points history log */}
                  <div>
                    <h3 className="font-bold text-sm text-dark-800 mb-3.5">Points Ledger Transactions</h3>

                    {pointsHistory.length === 0 ? (
                      <p className="text-xs text-dark-400 text-center py-4 bg-dark-50/10 rounded-xl">No points transactions recorded.</p>
                    ) : (
                      <div className="overflow-x-auto rounded-2xl border border-dark-100">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-dark-50 text-dark-500 font-bold border-b border-dark-100">
                              <th className="p-3.5">Date</th>
                              <th className="p-3.5">Description</th>
                              <th className="p-3.5">Type</th>
                              <th className="p-3.5 text-right">Points</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-dark-100 text-dark-700">
                            {pointsHistory.map((log) => (
                              <tr key={log.id} className="hover:bg-dark-50/50">
                                <td className="p-3.5 font-medium">{new Date(log.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                                <td className="p-3.5 font-semibold text-dark-800">{log.reason}</td>
                                <td className="p-3.5">
                                  <span className={`inline-block font-bold px-2 py-0.5 rounded text-[10px] ${log.type === 'earned' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                    }`}>
                                    {log.type.toUpperCase()}
                                  </span>
                                </td>
                                <td className={`p-3.5 font-extrabold text-right text-sm ${log.type === 'earned' ? 'text-green-600' : 'text-red-500'
                                  }`}>
                                  {log.type === 'earned' ? `+${log.points}` : `-${log.points}`}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                </div>
              )}

              {/* ── REFER & EARN TAB ─────────────────────────────────────── */}
              {activeTab === 'refer' && (
                <div className="space-y-8 animate-fade-in max-w-xl mx-auto text-center py-4">
                  <div className="w-16 h-16 rounded-full bg-neutral-50 text-primary-600 flex items-center justify-center mx-auto mb-4 border border-neutral-200 shadow-sm">
                    <Gift size={28} />
                  </div>

                  <div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-dark-900 leading-tight mb-2">
                      Refer a Friend & Earn Points!
                    </h2>
                    <p className="text-xs sm:text-sm text-dark-500 leading-relaxed">
                      Share the love for TrendHive. Invite your friends to shop and earn points rewards when they place their first orders!
                    </p>
                  </div>

                  {/* Visual Copy referral widget */}
                  <div className="bg-dark-50/60 p-6 rounded-3xl border border-dark-100 max-w-md mx-auto my-6">
                    <span className="block text-[10px] font-bold text-dark-400 uppercase tracking-widest mb-2">Your Invitation Code</span>
                    <div className="bg-white border border-dark-200 rounded-2xl flex items-center justify-between p-2 pl-4">
                      <code className="text-sm sm:text-base font-mono font-black text-dark-950 tracking-wider select-all">
                        {currentUser.referralCode}
                      </code>
                      <button
                        onClick={handleCopyReferral}
                        className="btn-primary flex items-center gap-1 py-2 px-4 rounded-xl text-xs"
                      >
                        <Copy size={13} />
                        Copy
                      </button>
                    </div>
                  </div>

                  {/* Infographic Steps */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left my-8">
                    <div className="p-4 bg-white border border-dark-100 rounded-2xl shadow-sm">
                      <span className="w-6 h-6 rounded-full bg-dark-900 text-white font-extrabold flex items-center justify-center text-xs mb-3 shadow">1</span>
                      <h4 className="text-xs font-bold text-dark-800 mb-1">Share Code</h4>
                      <p className="text-[10px] text-dark-500 leading-normal">Send your invitation code to a friend who doesn't have a profile yet.</p>
                    </div>
                    <div className="p-4 bg-white border border-dark-100 rounded-2xl shadow-sm">
                      <span className="w-6 h-6 rounded-full bg-dark-900 text-white font-extrabold flex items-center justify-center text-xs mb-3 shadow">2</span>
                      <h4 className="text-xs font-bold text-dark-800 mb-1">Friend Places Order</h4>
                      <p className="text-[10px] text-dark-500 leading-normal">Your friend creates their account and completes their first purchase.</p>
                    </div>
                    <div className="p-4 bg-white border border-dark-100 rounded-2xl shadow-sm">
                      <span className="w-6 h-6 rounded-full bg-dark-900 text-white font-extrabold flex items-center justify-center text-xs mb-3 shadow">3</span>
                      <h4 className="text-xs font-bold text-dark-800 mb-1">Earn Points!</h4>
                      <p className="text-[10px] text-dark-500 leading-normal">Once the return window closes, you receive 500 Loyalty points (value ₹50).</p>
                    </div>
                  </div>

                  {/* Referral statistics summary */}
                  <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto pt-4 border-t border-dark-100/60">
                    <div className="text-center">
                      <span className="block text-[9px] font-bold text-dark-400 uppercase tracking-widest mb-0.5">Friends Referred</span>
                      <span className="text-xl font-bold text-dark-900">{currentUser.referredCount || 0}</span>
                    </div>
                    <div className="text-center">
                      <span className="block text-[9px] font-bold text-dark-400 uppercase tracking-widest mb-0.5">Total Rewards Earned</span>
                      <span className="text-xl font-bold text-primary-600 flex items-center justify-center gap-0.5">
                        <Star size={15} className="fill-primary-600 text-primary-600" />
                        {currentUser.referralRewardsEarned || 0}
                      </span>
                    </div>
                  </div>

                </div>
              )}

            </div>
          </div>

        </div>
      </div>

      {/* ── ADDRESS ADD / EDIT MODAL ────────────────────────────────────── */}
      {isAddressModalOpen && (
        <div className="fixed inset-0 z-[100] bg-dark-950/60 backdrop-blur-[1.5px] flex items-center justify-center p-4 animate-fade-in font-sans">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 sm:p-8 shadow-2xl border border-dark-100 animate-slide-up relative max-h-[90vh] overflow-y-auto">
            {/* Close Cross */}
            <button
              onClick={() => setIsAddressModalOpen(false)}
              className="absolute right-6 top-6 p-1 rounded-lg hover:bg-dark-50 text-dark-400 hover:text-dark-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-sans text-lg font-bold text-dark-900 leading-snug mb-5">
              {editingAddressId ? 'Edit Delivery Address' : 'Add New Address'}
            </h3>

            <form onSubmit={handleAddressSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-1.5">Receiver Full Name *</label>
                <input
                  type="text"
                  required
                  value={addressForm.fullName}
                  onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                  placeholder="Jane Doe"
                  className="w-full px-3.5 py-2 border border-dark-200 rounded-xl text-sm bg-white text-dark-900 focus:outline-none focus:ring-2 focus:ring-primary-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-1.5">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={addressForm.phone}
                  onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                  placeholder="9876543210"
                  className="w-full px-3.5 py-2 border border-dark-200 rounded-xl text-sm bg-white text-dark-900 focus:outline-none focus:ring-2 focus:ring-primary-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-1.5">Address Line 1 (Flat, House no, Building) *</label>
                <input
                  type="text"
                  required
                  value={addressForm.addressLine1}
                  onChange={(e) => setAddressForm({ ...addressForm, addressLine1: e.target.value })}
                  placeholder="Apartment 404, Building 3"
                  className="w-full px-3.5 py-2 border border-dark-200 rounded-xl text-sm bg-white text-dark-900 focus:outline-none focus:ring-2 focus:ring-primary-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-1.5">Address Line 2 (Area, Street, Sector)</label>
                <input
                  type="text"
                  value={addressForm.addressLine2}
                  onChange={(e) => setAddressForm({ ...addressForm, addressLine2: e.target.value })}
                  placeholder="Connaught Place"
                  className="w-full px-3.5 py-2 border border-dark-200 rounded-xl text-sm bg-white text-dark-900 focus:outline-none focus:ring-2 focus:ring-primary-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-1.5">City *</label>
                  <input
                    type="text"
                    required
                    value={addressForm.city}
                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                    placeholder="New Delhi"
                    className="w-full px-3.5 py-2 border border-dark-200 rounded-xl text-sm bg-white text-dark-900 focus:outline-none focus:ring-2 focus:ring-primary-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-1.5">State *</label>
                  <input
                    type="text"
                    required
                    value={addressForm.state}
                    onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                    placeholder="Delhi"
                    className="w-full px-3.5 py-2 border border-dark-200 rounded-xl text-sm bg-white text-dark-900 focus:outline-none focus:ring-2 focus:ring-primary-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-1.5">Pincode *</label>
                  <input
                    type="text"
                    required
                    value={addressForm.pincode}
                    onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value })}
                    placeholder="110001"
                    className="w-full px-3.5 py-2 border border-dark-200 rounded-xl text-sm bg-white text-dark-900 focus:outline-none focus:ring-2 focus:ring-primary-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-1.5">Address Type</label>
                  <select
                    value={addressForm.addressType}
                    onChange={(e) => setAddressForm({ ...addressForm, addressType: e.target.value })}
                    className="w-full px-3.5 py-2 border border-dark-200 rounded-xl text-sm bg-white text-dark-900 focus:outline-none focus:ring-2 focus:ring-primary-400"
                  >
                    <option value="Home">Home (All Day)</option>
                    <option value="Work">Work (9 AM - 5 PM)</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isDefault"
                  checked={addressForm.isDefault}
                  onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                  className="rounded border-dark-300 text-primary-600 focus:ring-primary-400"
                />
                <label htmlFor="isDefault" className="text-xs font-bold text-dark-600 uppercase cursor-pointer">
                  Set as default shipping address
                </label>
              </div>

              <div className="flex gap-3 pt-4 border-t border-dark-100">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-dark-950 hover:bg-dark-800 text-white rounded-xl text-xs font-bold tracking-wider uppercase transition-colors shadow-md"
                >
                  {editingAddressId ? 'Update Address' : 'Add Address'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddressModalOpen(false)}
                  className="px-6 py-3 border border-dark-200 text-dark-600 rounded-xl text-xs font-bold hover:bg-dark-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

// SVG components to avoid lucide imports if needed
const X = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

export default Profile;
