// src/pages/static/GiftCards.jsx
import { useState } from 'react';
import { Gift, ArrowRight, CheckCircle2, Star, Sparkles } from 'lucide-react';
import { toast } from 'react-hot-toast';
import usePageMeta from '../../hooks/usePageMeta';

const amounts = [500, 1000, 2000, 5000];

const features = [
  'Valid for 1 year from date of purchase',
  'Usable on all products across all categories',
  'Can be combined with loyalty points',
  'Instant digital delivery to recipient\'s email',
  'Non-refundable but transferable',
];

const GiftCards = () => {
  usePageMeta('Gift Cards', 'Gift the joy of fashion! TrendHive gift cards starting from ₹500. Perfect for birthdays, festivals & more.');
  const [selected, setSelected] = useState(1000);
  const [custom, setCustom] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [senderName, setSenderName] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const finalAmount = custom ? parseInt(custom) || 0 : selected;

  const handleBuy = (e) => {
    e.preventDefault();
    if (!recipientName || !recipientEmail || !senderName) {
      toast.error('Please fill in all required fields.');
      return;
    }
    if (finalAmount < 500) {
      toast.error('Minimum gift card value is ₹500.');
      return;
    }
    // Simulate purchase
    setSubmitted(true);
    toast.success(`Gift card worth ₹${finalAmount.toLocaleString('en-IN')} sent to ${recipientEmail}!`);
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={48} className="text-green-600" strokeWidth={1.5} />
          </div>
          <h1 className="font-display text-3xl font-bold text-dark-900 mb-3">Gift Card Sent! 🎉</h1>
          <p className="text-dark-500 mb-2">
            A <strong>₹{finalAmount.toLocaleString('en-IN')}</strong> TrendHive gift card has been sent to <strong>{recipientEmail}</strong>.
          </p>
          <p className="text-dark-400 text-sm mb-8">The recipient will receive an email with their unique gift card code within a few minutes.</p>
          <button onClick={() => setSubmitted(false)} className="btn-primary">Send Another Gift Card</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="relative bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-800 py-20 px-4 text-center overflow-hidden">
        <div className="giftcards-hero-bg absolute inset-0 opacity-10" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary-700/80 to-dark-900/60" />
        <div className="relative">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 border border-white/30 text-white text-xs font-semibold mb-5">
            <Sparkles size={12} />
            Perfect for any occasion
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mb-4">TrendHive Gift Cards</h1>
          <p className="text-white/80 text-lg max-w-xl mx-auto">Give the gift of style. Let your loved ones pick exactly what they want from India's premium fashion destination.</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid lg:grid-cols-2 gap-12 items-start">

          {/* Left: Form */}
          <div>
            <h2 className="font-display text-2xl font-bold text-dark-900 mb-6">Send a Gift Card</h2>
            <form onSubmit={handleBuy} className="space-y-6">

              {/* Amount selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-3">Select Amount</label>
                <div className="grid grid-cols-4 gap-2 mb-3">
                  {amounts.map(amt => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => { setSelected(amt); setCustom(''); }}
                      className={`py-3 rounded-xl text-sm font-bold border-2 transition-all ${
                        selected === amt && !custom
                          ? 'border-primary-600 bg-primary-50 text-primary-700'
                          : 'border-dark-200 text-dark-600 hover:border-primary-300'
                      }`}
                    >
                      ₹{amt.toLocaleString('en-IN')}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-500 font-bold text-sm">₹</span>
                  <input
                    type="number"
                    value={custom}
                    onChange={e => { setCustom(e.target.value); setSelected(0); }}
                    placeholder="Custom amount (min ₹500)"
                    min="500"
                    max="50000"
                    className="w-full pl-8 pr-4 py-3 rounded-xl border border-dark-200 focus:ring-2 focus:ring-primary-400 focus:border-transparent outline-none text-sm"
                  />
                </div>
              </div>

              {/* Recipient details */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-2">Recipient Name *</label>
                  <input type="text" value={recipientName} onChange={e => setRecipientName(e.target.value)} placeholder="Who is this for?" className="w-full px-4 py-3 rounded-xl border border-dark-200 focus:ring-2 focus:ring-primary-400 focus:border-transparent outline-none text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-2">Recipient Email *</label>
                  <input type="email" value={recipientEmail} onChange={e => setRecipientEmail(e.target.value)} placeholder="Gift card will be sent here" className="w-full px-4 py-3 rounded-xl border border-dark-200 focus:ring-2 focus:ring-primary-400 focus:border-transparent outline-none text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-2">Your Name *</label>
                  <input type="text" value={senderName} onChange={e => setSenderName(e.target.value)} placeholder="From..." className="w-full px-4 py-3 rounded-xl border border-dark-200 focus:ring-2 focus:ring-primary-400 focus:border-transparent outline-none text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-dark-500 mb-2">Personal Message (optional)</label>
                  <textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Add a warm message..." rows={3} className="w-full px-4 py-3 rounded-xl border border-dark-200 focus:ring-2 focus:ring-primary-400 focus:border-transparent outline-none text-sm resize-none" />
                </div>
              </div>

              <button type="submit" className="w-full py-4 rounded-full bg-primary-600 hover:bg-primary-700 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary-600/25 transition-all hover:-translate-y-0.5">
                <Gift size={18} />
                Send Gift Card — ₹{finalAmount > 0 ? finalAmount.toLocaleString('en-IN') : '—'}
                <ArrowRight size={16} />
              </button>
            </form>
          </div>

          {/* Right: Preview + Features */}
          <div className="space-y-6">
            {/* Card Preview */}
            <div className="relative rounded-3xl overflow-hidden h-52 bg-gradient-to-br from-primary-600 via-neutral-800 to-primary-900 p-6 flex flex-col justify-between shadow-2xl shadow-primary-600/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Gift size={24} className="text-white" strokeWidth={1.5} />
                  <span className="font-display font-bold text-white text-xl">TrendHive</span>
                </div>
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => <Star key={i} size={12} className="text-white/50" fill="currentColor" />)}
                </div>
              </div>
              <div>
                <p className="text-white/60 text-xs mb-1">Gift Card Value</p>
                <p className="font-display text-4xl font-black text-white">
                  {finalAmount > 0 ? `₹${finalAmount.toLocaleString('en-IN')}` : '₹ —'}
                </p>
                {recipientName && <p className="text-white/80 text-sm mt-2">For: <strong>{recipientName}</strong></p>}
              </div>
            </div>

            {/* Features */}
            <div className="card p-6">
              <h3 className="font-bold text-dark-900 mb-4">What's Included</h3>
              <ul className="space-y-3">
                {features.map(f => (
                  <li key={f} className="flex items-start gap-3 text-sm text-dark-600">
                    <CheckCircle2 size={16} className="text-green-500 flex-shrink-0 mt-0.5" strokeWidth={2} />
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl text-xs text-amber-800">
              <strong>Note:</strong> This is a demo feature. In production, gift cards would be processed via a real payment gateway and delivered via email.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GiftCards;
