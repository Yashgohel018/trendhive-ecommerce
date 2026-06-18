// src/components/home/NewsletterSection.jsx
import { useState } from 'react';
import { Mail, ArrowRight, CheckCircle, Gift, Bell, Tag } from 'lucide-react';

const perks = [
  { icon: Gift,  text: '₹200 welcome discount' },
  { icon: Bell,  text: 'New arrival alerts'    },
  { icon: Tag,   text: 'Exclusive member deals' },
];

const NewsletterSection = () => {
  const [email,     setEmail]     = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error,     setError]     = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <section className="py-20 bg-gradient-to-br from-dark-950 via-primary-950 to-dark-950 relative overflow-hidden">

      {/* Decorative circles */}
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-primary-600/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-neutral-600/10 blur-3xl pointer-events-none" />

      <div className="relative max-w-2xl mx-auto px-4 sm:px-6 text-center">

        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary-500/30 text-primary-400 text-xs font-semibold mb-6">
          <Mail size={12} strokeWidth={2} />
          Newsletter
        </div>

        <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-4">
          Stay Ahead of the Trend
        </h2>
        <p className="text-dark-300 text-base mb-8 max-w-md mx-auto leading-relaxed">
          Subscribe to get first access to new collections, exclusive deals, and style inspiration.
        </p>

        {/* Perks */}
        <div className="flex flex-wrap justify-center gap-4 mb-10">
          {perks.map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-2 text-sm text-dark-300">
              <Icon size={14} className="text-primary-400" strokeWidth={2} />
              {text}
            </div>
          ))}
        </div>

        {submitted ? (
          <div className="flex flex-col items-center gap-3 animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center">
              <CheckCircle size={32} className="text-emerald-400" strokeWidth={1.75} />
            </div>
            <h3 className="text-white text-xl font-semibold font-display">You're in!</h3>
            <p className="text-dark-400 text-sm">Welcome aboard. Check your inbox for your ₹200 discount code.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <div className="relative flex-1">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-500" strokeWidth={1.75} />
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(''); }}
                placeholder="Enter your email address"
                className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white/10 border border-white/15 text-white placeholder-dark-500 text-sm focus:outline-none focus:border-primary-500 focus:bg-white/15 transition-all"
              />
            </div>
            <button
              type="submit"
              className="flex-shrink-0 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-all duration-200 shadow-lg hover:shadow-primary-900/40 hover:-translate-y-0.5"
            >
              Subscribe
              <ArrowRight size={15} />
            </button>
          </form>
        )}

        {error && (
          <p className="mt-3 text-sm text-red-400 animate-fade-in">{error}</p>
        )}

        <p className="mt-5 text-xs text-dark-600">
          No spam, ever. Unsubscribe at any time.
        </p>
      </div>
    </section>
  );
};

export default NewsletterSection;
