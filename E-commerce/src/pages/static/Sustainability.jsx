// src/pages/static/Sustainability.jsx
import { Leaf, Recycle, Truck, Sun, Heart, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import usePageMeta from '../../hooks/usePageMeta';

const pillars = [
  {
    icon: Recycle, color: 'bg-green-100 text-green-700',
    title: 'Eco-Friendly Packaging',
    desc: 'All TrendHive orders are shipped in 100% recycled or biodegradable packaging. We\'ve eliminated single-use plastic from our fulfilment centres entirely.',
    stat: '100%', statLabel: 'plastic-free packaging',
  },
  {
    icon: Truck, color: 'bg-blue-100 text-blue-700',
    title: 'Carbon-Neutral Shipping',
    desc: 'We offset 100% of carbon emissions from every delivery by investing in verified reforestation projects across India through our partner Climate Connect.',
    stat: '0 kg', statLabel: 'net CO₂ per delivery',
  },
  {
    icon: Sun, color: 'bg-amber-100 text-amber-700',
    title: 'Renewable Energy',
    desc: 'Our fulfilment warehouse runs entirely on solar power. We\'re targeting 100% renewable energy across all operations by 2027.',
    stat: '85%', statLabel: 'solar-powered operations',
  },
  {
    icon: Heart, color: 'bg-rose-100 text-rose-700',
    title: 'Fair Trade Partners',
    desc: 'We exclusively partner with brands that comply with fair labour practices and ethical manufacturing standards — audited annually by third-party inspectors.',
    stat: '100%', statLabel: 'ethically sourced brands',
  },
];

const goals = [
  { year: '2024', done: true,  goal: 'Eliminate all single-use plastic from packaging' },
  { year: '2025', done: true,  goal: 'Achieve carbon-neutral shipping across all zones' },
  { year: '2026', done: false, goal: 'Launch TrendHive Resale — giving clothes a second life' },
  { year: '2027', done: false, goal: '100% renewable energy across all operations' },
  { year: '2028', done: false, goal: 'Plant 1 million trees through reforestation initiatives' },
];

const Sustainability = () => {
  usePageMeta('Sustainability', 'TrendHive\'s commitment to sustainable fashion — eco-friendly packaging, carbon-neutral shipping, and ethical sourcing.');
  return (
    <div className="min-h-screen">
      <div className="relative overflow-hidden py-24 px-4 text-center bg-gradient-to-br from-green-950 via-emerald-900 to-dark-950">
        <div className="sustainability-hero-bg absolute inset-0 opacity-10" />
        <div className="absolute inset-0 bg-gradient-to-br from-green-950/90 to-dark-950/80" />
        <div className="relative max-w-3xl mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-green-500/20 flex items-center justify-center mx-auto mb-6">
            <Leaf size={30} className="text-green-400" strokeWidth={1.5} />
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mb-5">Fashion Without<br /><span className="text-green-400">Compromise</span></h1>
          <p className="text-green-200/80 text-lg max-w-2xl mx-auto">
            We believe great style and a healthy planet aren't mutually exclusive. Here's how TrendHive is working toward a more sustainable future.
          </p>
        </div>
      </div>

      {/* Impact numbers */}
      <div className="bg-white border-b border-dark-100 py-12 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { value: '2.5M+', label: 'Plastic pieces eliminated' },
            { value: '50K+', label: 'kg of CO₂ offset' },
            { value: '12K+', label: 'Trees planted' },
            { value: '100%', label: 'Ethically sourced brands' },
          ].map(({ value, label }) => (
            <div key={label}>
              <p className="font-display text-3xl font-black text-green-700">{value}</p>
              <p className="text-sm text-dark-500 mt-1">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Pillars */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="font-display text-3xl font-bold text-dark-900 text-center mb-12">Our Sustainability Pillars</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map(({ icon: Icon, color, title, desc, stat, statLabel }) => (
            <div key={title} className="card p-6 flex flex-col gap-4">
              <div className={`w-12 h-12 rounded-2xl ${color} flex items-center justify-center`}>
                <Icon size={22} strokeWidth={1.75} />
              </div>
              <div>
                <p className="font-display text-2xl font-black text-dark-950">{stat}</p>
                <p className="text-xs text-dark-400">{statLabel}</p>
              </div>
              <div>
                <p className="font-bold text-dark-900 mb-1">{title}</p>
                <p className="text-sm text-dark-500 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Roadmap */}
      <div className="bg-dark-50/50 py-16 px-4">
        <div className="max-w-2xl mx-auto">
          <h2 className="font-display text-3xl font-bold text-dark-900 text-center mb-10">Our Green Roadmap</h2>
          <div className="relative pl-8">
            <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-dark-200" />
            <div className="space-y-6">
              {goals.map(({ year, done, goal }) => (
                <div key={year} className="relative">
                  <div className={`absolute -left-8 w-6 h-6 rounded-full border-2 flex items-center justify-center ${done ? 'bg-green-500 border-green-500' : 'bg-white border-dark-300'}`}>
                    {done && <span className="text-white text-xs font-bold">✓</span>}
                  </div>
                  <div className={`p-4 rounded-xl border ${done ? 'bg-green-50 border-green-200' : 'bg-white border-dark-100'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs font-bold uppercase tracking-wider ${done ? 'text-green-700' : 'text-dark-400'}`}>{year}</span>
                      {done && <span className="text-[10px] font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded-full">ACHIEVED</span>}
                    </div>
                    <p className={`text-sm font-medium ${done ? 'text-green-900' : 'text-dark-700'}`}>{goal}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="bg-gradient-to-br from-green-700 to-emerald-900 py-14 px-4 text-center">
        <h2 className="font-display text-3xl font-bold text-white mb-3">Shop Consciously</h2>
        <p className="text-green-200 mb-8 max-w-md mx-auto">Every purchase at TrendHive contributes to a greener future. Browse our sustainable collection today.</p>
        <Link to="/products" className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-green-800 font-bold hover:bg-white/90 transition-colors shadow-xl">
          Shop Now <ArrowRight size={18} />
        </Link>
      </div>
    </div>
  );
};

export default Sustainability;
