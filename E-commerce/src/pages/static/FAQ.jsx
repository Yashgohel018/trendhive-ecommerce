// src/pages/static/FAQ.jsx
import { useState } from 'react';
import { ChevronDown, Search, ShoppingBag, Truck, RefreshCw, Shield, CreditCard, User } from 'lucide-react';
import usePageMeta from '../../hooks/usePageMeta';

const categories = [
  { id: 'orders', icon: ShoppingBag, label: 'Orders & Shipping' },
  { id: 'returns', icon: RefreshCw,   label: 'Returns & Refunds' },
  { id: 'payment', icon: CreditCard,  label: 'Payments'          },
  { id: 'account', icon: User,        label: 'Account'           },
  { id: 'authenticity', icon: Shield, label: 'Authenticity'      },
];

const faqs = [
  // Orders & Shipping
  { cat: 'orders', q: 'How long does delivery take?', a: 'Standard delivery takes 3–5 business days. Express delivery (₹99 extra) takes 1–2 business days. We deliver across 27,000+ pincodes in India.' },
  { cat: 'orders', q: 'Is there free shipping?', a: 'Yes! Orders above ₹999 get free standard shipping. Orders below ₹999 have a flat shipping fee of ₹99.' },
  { cat: 'orders', q: 'Can I track my order?', a: 'Absolutely. Once your order is shipped, you\'ll receive a tracking ID via the notification centre in your account. You can also use our Track Order page.' },
  { cat: 'orders', q: 'Can I change or cancel my order?', a: 'Orders can be cancelled before they are shipped (status: PROCESSING or PAYMENT_CONFIRMED). Visit My Orders → Order Detail to cancel. Once shipped, cancellation is not possible.' },
  { cat: 'orders', q: 'Do you ship internationally?', a: 'Currently TrendHive ships only within India. International shipping is planned for late 2026.' },
  // Returns
  { cat: 'returns', q: 'What is TrendHive\'s return policy?', a: 'We offer a 30-day hassle-free return window from the date of delivery. Items must be unworn, unwashed, with original tags attached.' },
  { cat: 'returns', q: 'How do I initiate a return?', a: 'Go to My Orders → select your order → click "Request Return". Choose the items, select a reason, and submit. Our team will approve within 24–48 hours.' },
  { cat: 'returns', q: 'When will I receive my refund?', a: 'Refunds are processed within 5–7 business days after we receive the returned item and verify its condition. The amount is credited to your original payment method.' },
  { cat: 'returns', q: 'Can I exchange an item instead of returning it?', a: 'Yes! When initiating a return, choose "Exchange" instead of "Refund". Select the replacement size/colour and we\'ll ship it once we receive your return.' },
  // Payments
  { cat: 'payment', q: 'What payment methods do you accept?', a: 'We accept Razorpay (UPI, Net Banking, Debit/Credit Cards), Stripe (International cards), and Cash on Delivery (COD) for eligible pincodes.' },
  { cat: 'payment', q: 'Is my payment information secure?', a: 'Absolutely. We use industry-standard encryption and never store your card details. All payments are processed via PCI-DSS compliant gateways (Razorpay / Stripe).' },
  { cat: 'payment', q: 'Can I use a coupon code?', a: 'Yes! Enter your coupon code in the cart before checkout. Active coupons (e.g., TREND10 for 10% off) are visible in the coupon field. Only one coupon per order.' },
  { cat: 'payment', q: 'What are Loyalty Points?', a: 'Earn 10 points for every ₹100 spent. Accumulate points and redeem them for discounts on future orders. Check your points balance in My Profile.' },
  // Account
  { cat: 'account', q: 'How do I create an account?', a: 'Click "Create Account" on the login page. Enter your name, email, phone, and password. You\'ll receive a 6-digit OTP on screen (simulated) to verify your account.' },
  { cat: 'account', q: 'I forgot my password. What do I do?', a: 'Click "Forgot Password?" on the login page and enter your registered email. A password reset link will be sent (simulated in demo mode). Click it to set a new password.' },
  { cat: 'account', q: 'Can I sign in with Google?', a: 'Yes! Click "Use Sandbox Google Chooser" on the login page. In production, configure your VITE_GOOGLE_CLIENT_ID to enable real Google OAuth.' },
  { cat: 'account', q: 'How do I update my address?', a: 'Go to My Profile → Address Book. You can add, edit, delete, or set a default address at any time.' },
  // Authenticity
  { cat: 'authenticity', q: 'Are all products on TrendHive genuine?', a: 'Yes, 100%. We source directly from brands and authorised distributors. Every product is verified before listing. We have a strict zero-tolerance policy for counterfeits.' },
  { cat: 'authenticity', q: 'How can I verify a product\'s authenticity?', a: 'Each product comes with the original brand tag, packaging, and (for electronics/accessories) a warranty card. If you ever doubt a product\'s authenticity, contact us immediately.' },
  { cat: 'authenticity', q: 'What if I receive a counterfeit or wrong item?', a: 'Contact our support team at support@trendhive.com within 48 hours. We\'ll arrange a free pickup and full refund, no questions asked.' },
];

const FAQ = () => {
  usePageMeta('FAQs', 'Find answers to common questions about orders, shipping, returns, payments, and more at TrendHive.');
  const [activeCat, setActiveCat] = useState('orders');
  const [search, setSearch] = useState('');
  const [openIndex, setOpenIndex] = useState(null);

  const filtered = faqs.filter(f => {
    const matchCat = !search && f.cat === activeCat;
    const matchSearch = search && (
      f.q.toLowerCase().includes(search.toLowerCase()) ||
      f.a.toLowerCase().includes(search.toLowerCase())
    );
    return matchCat || matchSearch;
  });

  return (
    <div className="min-h-screen">

      {/* Hero */}
      <div className="bg-gradient-to-br from-dark-950 to-primary-950 py-20 px-4 text-center">
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mb-4">How can we help?</h1>
        <p className="text-dark-300 mb-8">Find answers to common questions, or contact our support team.</p>
        <div className="relative max-w-md mx-auto">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
          <input
            type="text"
            value={search}
            onChange={e => { setSearch(e.target.value); setOpenIndex(null); }}
            placeholder="Search FAQs..."
            className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white/10 border border-white/15 text-white placeholder-dark-400 focus:outline-none focus:border-primary-500 text-sm"
          />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col lg:flex-row gap-10">

          {/* Category sidebar */}
          {!search && (
            <aside className="lg:w-56 flex-shrink-0">
              <p className="text-xs font-bold uppercase tracking-widest text-dark-400 mb-4">Categories</p>
              <div className="flex flex-row lg:flex-col gap-2 flex-wrap">
                {categories.map(({ id, icon: Icon, label }) => (
                  <button
                    key={id}
                    onClick={() => { setActiveCat(id); setOpenIndex(null); }}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-left transition-all ${
                      activeCat === id
                        ? 'bg-primary-50 text-primary-700 border border-primary-200'
                        : 'text-dark-600 hover:bg-dark-50'
                    }`}
                  >
                    <Icon size={16} strokeWidth={1.75} />
                    {label}
                  </button>
                ))}
              </div>
            </aside>
          )}

          {/* Questions */}
          <div className="flex-1">
            {search && (
              <p className="text-sm text-dark-500 mb-6">{filtered.length} result{filtered.length !== 1 ? 's' : ''} for "{search}"</p>
            )}
            {filtered.length === 0 ? (
              <div className="text-center py-16 text-dark-400">
                <Search size={40} className="mx-auto mb-4 opacity-30" />
                <p className="font-semibold">No results found</p>
                <p className="text-sm mt-1">Try a different search term</p>
              </div>
            ) : (
              <div className="divide-y divide-dark-100">
                {filtered.map((faq, i) => (
                  <div key={i} className="py-5">
                    <button
                      onClick={() => setOpenIndex(openIndex === i ? null : i)}
                      className="w-full flex items-center justify-between gap-4 text-left group"
                    >
                      <span className={`text-base font-semibold transition-colors ${openIndex === i ? 'text-primary-600' : 'text-dark-900 group-hover:text-primary-600'}`}>
                        {faq.q}
                      </span>
                      <ChevronDown
                        size={18}
                        className={`flex-shrink-0 text-dark-400 transition-transform duration-300 ${openIndex === i ? 'rotate-180 text-primary-500' : ''}`}
                      />
                    </button>
                    {openIndex === i && (
                      <p className="mt-3 text-dark-500 text-sm leading-relaxed pr-6 animate-fade-in">{faq.a}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Still need help */}
        <div className="mt-16 bg-primary-50 border border-primary-100 rounded-2xl p-8 text-center">
          <h3 className="font-display text-xl font-bold text-dark-900 mb-2">Still need help?</h3>
          <p className="text-dark-500 text-sm mb-6">Our support team is available 24/7 to assist you with any queries.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href="mailto:support@trendhive.com" className="btn-primary text-sm">Email Support</a>
            <a href="tel:+919876543210" className="btn-secondary text-sm">+91 98765 43210</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQ;
