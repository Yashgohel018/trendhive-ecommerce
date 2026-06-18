// src/pages/static/Press.jsx
import { ExternalLink, Download, Mail } from 'lucide-react';
import usePageMeta from '../../hooks/usePageMeta';

const coverage = [
  { outlet: 'Economic Times', headline: 'TrendHive crosses ₹50 Cr GMV in second year, eyes Series A', date: 'Apr 2026', logo: 'ET', url: '#' },
  { outlet: 'YourStory',      headline: 'How TrendHive is making premium fashion accessible to Tier-2 India', date: 'Feb 2026', logo: 'YS', url: '#' },
  { outlet: 'Inc42',          headline: 'TrendHive\'s authenticity-first model is disrupting the fashion e-commerce space', date: 'Jan 2026', logo: 'I42', url: '#' },
  { outlet: 'Business Today', headline: '5 D2C fashion startups to watch in 2026 — TrendHive leads the pack', date: 'Dec 2025', logo: 'BT', url: '#' },
  { outlet: 'Mint',           headline: 'TrendHive raises ₹12 Cr seed round led by Tiger Global', date: 'Sep 2025', logo: 'M', url: '#' },
  { outlet: 'Tech Crunch IN', headline: 'TrendHive launches express fashion delivery in 10 cities', date: 'Jun 2025', logo: 'TC', url: '#' },
];

const resources = [
  { label: 'TrendHive Brand Kit (Logo, Colors, Fonts)', size: '4.2 MB' },
  { label: 'Company Fact Sheet — 2026', size: '320 KB' },
  { label: 'Founder Headshots (Hi-res)', size: '8.1 MB' },
  { label: 'Product Screenshots Package', size: '12 MB' },
];

const Press = () => {
  usePageMeta('Press', 'TrendHive press room — media coverage, press releases, brand assets, and contact information for journalists.');
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="bg-gradient-to-br from-dark-950 to-primary-950 py-20 px-4 text-center">
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mb-4">Press Room</h1>
        <p className="text-dark-300 max-w-xl mx-auto">Media coverage, press releases, and brand resources for journalists and content creators.</p>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">

        {/* Key facts */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-14">
          {[
            { value: '2022', label: 'Founded' },
            { value: '50K+', label: 'Customers' },
            { value: '₹50Cr+', label: 'Annual GMV' },
            { value: 'Mumbai', label: 'Headquarters' },
          ].map(({ value, label }) => (
            <div key={label} className="card p-5 text-center">
              <p className="font-display text-2xl font-black text-dark-950">{value}</p>
              <p className="text-sm text-dark-500 mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Media Coverage */}
        <section className="mb-14">
          <h2 className="font-display text-2xl font-bold text-dark-900 mb-6">Media Coverage</h2>
          <div className="space-y-3">
            {coverage.map(({ outlet, headline, date, logo, url }) => (
              <a
                key={headline}
                href={url}
                onClick={e => e.preventDefault()}
                className="card p-5 flex items-center gap-5 hover:border-primary-200 transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-dark-100 flex items-center justify-center flex-shrink-0 font-black text-dark-500 text-sm group-hover:bg-primary-50 group-hover:text-primary-700 transition-colors">
                  {logo}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-dark-400 mb-0.5">{outlet} · {date}</p>
                  <p className="text-sm font-semibold text-dark-800 group-hover:text-primary-700 transition-colors leading-snug truncate">{headline}</p>
                </div>
                <ExternalLink size={15} className="text-dark-300 flex-shrink-0 group-hover:text-primary-500" />
              </a>
            ))}
          </div>
        </section>

        {/* Press Kit Downloads */}
        <section className="mb-14">
          <h2 className="font-display text-2xl font-bold text-dark-900 mb-6">Press Kit Downloads</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {resources.map(({ label, size }) => (
              <div key={label} className="card p-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center flex-shrink-0">
                  <Download size={16} className="text-primary-600" strokeWidth={2} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-dark-800 truncate">{label}</p>
                  <p className="text-xs text-dark-400">{size}</p>
                </div>
                <button
                  onClick={() => alert('Download available in production build.')}
                  className="text-xs font-bold text-primary-600 hover:text-primary-700 flex-shrink-0"
                >
                  Download
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Media Contact */}
        <section className="bg-dark-950 rounded-3xl p-8 text-center">
          <div className="w-12 h-12 rounded-2xl bg-primary-600/20 flex items-center justify-center mx-auto mb-4">
            <Mail size={22} className="text-primary-400" />
          </div>
          <h2 className="font-display text-2xl font-bold text-white mb-2">Media Enquiries</h2>
          <p className="text-dark-400 text-sm mb-6 max-w-sm mx-auto">For press enquiries, interview requests, or high-resolution assets, contact our communications team.</p>
          <a href="mailto:press@trendhive.com" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold transition-colors">
            press@trendhive.com
          </a>
        </section>
      </div>
    </div>
  );
};

export default Press;
