// src/pages/Blog.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Tag, ArrowRight, Mail, Sparkles, BookOpen, TrendingUp, Palette } from 'lucide-react';
import usePageMeta from '../hooks/usePageMeta';

const MOCK_ARTICLES = [
  {
    id: 1,
    slug: 'summer-trends-2026',
    category: 'Trends',
    title: 'Top 10 Summer Fashion Trends You Need to Know in 2026',
    excerpt:
      'From breathable linen co-ords to bold tropical prints — discover the definitive summer style playbook curated by our fashion editors.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
    author: 'Priya Sharma',
    authorAvatar: 'https://i.pravatar.cc/40?img=47',
    date: '2026-06-10',
    readTime: '5 min read',
    tags: ['Summer', 'Trends', '2026'],
    featured: true,
  },
  {
    id: 2,
    slug: 'build-capsule-wardrobe',
    category: 'Style Tips',
    title: 'How to Build a Capsule Wardrobe That Actually Works',
    excerpt:
      `A capsule wardrobe is not about minimalism \u2014 it's about intentionality. We break down the 30 essential pieces every modern wardrobe needs.`,
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&q=80',
    author: 'Rohan Mehta',
    authorAvatar: 'https://i.pravatar.cc/40?img=12',
    date: '2026-06-05',
    readTime: '7 min read',
    tags: ['Style', 'Capsule', 'Basics'],
    featured: false,
  },
  {
    id: 3,
    slug: 'sustainable-fashion-guide',
    category: 'Guides',
    title: 'The Complete Guide to Sustainable Fashion in India',
    excerpt:
      `Shopping sustainably doesn't have to break the bank. Explore eco-friendly brands, fabric choices, and styling tips for a greener closet.`,
    image: 'https://images.unsplash.com/photo-1606041008023-472dfb5e530f?w=800&q=80',
    author: 'Ananya Patel',
    authorAvatar: 'https://i.pravatar.cc/40?img=32',
    date: '2026-05-28',
    readTime: '9 min read',
    tags: ['Sustainability', 'Eco', 'Guide'],
    featured: false,
  },
  {
    id: 4,
    slug: 'streetwear-guide-2026',
    category: 'Style Tips',
    title: 'Streetwear 101: Elevate Your Off-Duty Look This Season',
    excerpt:
      `Bold sneakers, oversized silhouettes, and graphic tees \u2014 the streetwear playbook has evolved. Here's how to wear it right.`,
    image: 'https://images.unsplash.com/photo-1552874869-5c39ec9288dc?w=800&q=80',
    author: 'Dev Arora',
    authorAvatar: 'https://i.pravatar.cc/40?img=15',
    date: '2026-05-20',
    readTime: '4 min read',
    tags: ['Streetwear', 'Casual', 'Sneakers'],
    featured: false,
  },
  {
    id: 5,
    slug: 'colour-theory-fashion',
    category: 'Guides',
    title: 'Colour Theory for Fashion: How to Mix & Match Like a Pro',
    excerpt:
      'Understanding complementary, analogous, and triadic colour palettes can transform your everyday outfits from flat to electric.',
    image: 'https://images.unsplash.com/photo-1558618047-f4e80e3a3f17?w=800&q=80',
    author: 'Priya Sharma',
    authorAvatar: 'https://i.pravatar.cc/40?img=47',
    date: '2026-05-12',
    readTime: '6 min read',
    tags: ['Color', 'Styling', 'Tips'],
    featured: false,
  },
];

const CATEGORY_ICONS = {
  'Trends': TrendingUp,
  'Style Tips': Sparkles,
  'Guides': BookOpen,
};

const CATEGORY_COLORS = {
  'Trends': '#111111',
  'Style Tips': '#8b5cf6',
  'Guides': '#3b82f6',
};

const CATEGORIES = ['All', 'Trends', 'Style Tips', 'Guides'];

const ArticleCard = ({ article, featured = false }) => {
  const CategoryIcon = CATEGORY_ICONS[article.category] || Palette;
  const catColor = CATEGORY_COLORS[article.category] || '#111111';

  if (featured) {
    return (
      <div className="group relative rounded-3xl overflow-hidden bg-dark-950 shadow-2xl h-[420px] flex flex-col justify-end cursor-pointer">
        <img
          src={article.image}
          alt={article.title}
          className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-50 group-hover:scale-105 transition-all duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-950/40 to-transparent" />
        <div className="relative z-10 p-8">
          <div className="flex items-center gap-2 mb-4">
            <span
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full"
              style={{ background: `${catColor}30`, color: catColor, border: `1px solid ${catColor}50` }}
            >
              <CategoryIcon size={11} strokeWidth={2.5} />
              {article.category}
            </span>
            <span className="text-dark-400 text-xs flex items-center gap-1">
              <Clock size={11} /> {article.readTime}
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight mb-3 group-hover:text-primary-300 transition-colors">
            {article.title}
          </h2>
          <p className="text-dark-300 text-sm leading-relaxed line-clamp-2 mb-5">{article.excerpt}</p>
          <div className="flex items-center gap-3">
            <img src={article.authorAvatar} alt={article.author} className="w-8 h-8 rounded-full object-cover border-2 border-white/20" />
            <span className="text-dark-300 text-sm">{article.author}</span>
            <span className="text-dark-500 text-sm">·</span>
            <span className="text-dark-400 text-sm">
              {new Date(article.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </span>
            <div className="ml-auto">
              <div className="flex items-center gap-1.5 text-primary-400 font-semibold text-sm group-hover:gap-2.5 transition-all">
                Read <ArrowRight size={15} strokeWidth={2.5} />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-dark-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col cursor-pointer">
      <div className="relative overflow-hidden h-48">
        <img
          src={article.image}
          alt={article.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3">
          <span
            className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full"
            style={{ background: `${catColor}ee`, color: '#fff' }}
          >
            <CategoryIcon size={10} strokeWidth={2.5} />
            {article.category}
          </span>
        </div>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-display text-base font-bold text-dark-950 leading-snug mb-2 group-hover:text-primary-600 transition-colors line-clamp-2">
          {article.title}
        </h3>
        <p className="text-dark-500 text-sm leading-relaxed line-clamp-2 flex-1 mb-4">{article.excerpt}</p>
        <div className="flex items-center gap-2 pt-4 border-t border-dark-100">
          <img src={article.authorAvatar} alt={article.author} className="w-7 h-7 rounded-full object-cover" />
          <div className="flex-1 min-w-0">
            <div className="text-dark-800 text-xs font-semibold truncate">{article.author}</div>
            <div className="text-dark-400 text-[10px] flex items-center gap-1">
              <Clock size={9} />
              {article.readTime} ·{' '}
              {new Date(article.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Blog = () => {
  usePageMeta(
    'Blog — Style Tips, Trends & Guides',
    'Discover fashion tips, trend reports, and styling guides from the TrendHive editorial team.'
  );

  const [activeCategory, setActiveCategory] = useState('All');
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(() => {
    return localStorage.getItem('trendhive_newsletter_subscribed') === 'true';
  });

  const featured = MOCK_ARTICLES[0];
  const filteredArticles = MOCK_ARTICLES.slice(1).filter(
    a => activeCategory === 'All' || a.category === activeCategory
  );

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    // Save to localStorage
    const subs = JSON.parse(localStorage.getItem('trendhive_newsletter_subscribers') || '[]');
    if (!subs.includes(email.toLowerCase())) {
      subs.push(email.toLowerCase());
      localStorage.setItem('trendhive_newsletter_subscribers', JSON.stringify(subs));
    }
    localStorage.setItem('trendhive_newsletter_subscribed', 'true');
    setSubscribed(true);
    setEmail('');
  };

  return (
    <div className="min-h-screen bg-dark-50/30">

      {/* ── Hero Section ── */}
      <div className="bg-white border-b border-dark-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex flex-col items-center text-center max-w-2xl mx-auto mb-10">
            <div className="inline-flex items-center gap-2 bg-primary-50 border border-primary-200 text-primary-700 px-4 py-1.5 rounded-full text-xs font-bold tracking-wide mb-5">
              <Sparkles size={12} strokeWidth={2.5} />
              TRENDHIVE EDITORIAL
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black text-dark-950 leading-tight mb-4">
              Style. Trends.{' '}
              <span className="bg-gradient-to-r from-dark-800 to-dark-600 bg-clip-text text-transparent">
                Inspiration.
              </span>
            </h1>
            <p className="text-dark-500 text-base sm:text-lg leading-relaxed">
              Your go-to source for fashion tips, trend forecasts, and expert styling guides from India's fashion community.
            </p>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex items-center justify-center gap-2 flex-wrap">
            {CATEGORIES.map(cat => {
              const isActive = activeCategory === cat;
              const catColor = CATEGORY_COLORS[cat];
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-5 py-2 rounded-full text-sm font-semibold border transition-all duration-200 ${
                    isActive
                      ? 'bg-dark-950 border-dark-950 text-white shadow-md'
                      : 'bg-white border-dark-200 text-dark-600 hover:border-dark-400 hover:text-dark-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Featured Article */}
        {(activeCategory === 'All' || activeCategory === featured.category) && (
          <div className="mb-10">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1.5 h-5 rounded bg-dark-900" />
              <span className="text-xs font-bold text-dark-400 uppercase tracking-widest">Featured</span>
            </div>
            <ArticleCard article={featured} featured={true} />
          </div>
        )}

        {/* Articles Grid */}
        {filteredArticles.length > 0 && (
          <>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-1.5 h-5 rounded bg-dark-900" />
              <span className="text-xs font-bold text-dark-400 uppercase tracking-widest">Latest Articles</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-14">
              {filteredArticles.map(article => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </>
        )}

        {/* Newsletter CTA */}
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-dark-950 via-dark-900 to-dark-800 p-8 sm:p-12 text-center shadow-2xl">
          {/* Background pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute -top-10 -left-10 w-48 h-48 rounded-full bg-white" />
            <div className="absolute -bottom-10 -right-10 w-64 h-64 rounded-full bg-white" />
            <div className="absolute top-1/2 left-1/4 w-32 h-32 rounded-full bg-white" />
          </div>
          <div className="relative z-10 max-w-xl mx-auto">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <Mail size={26} className="text-white" strokeWidth={1.75} />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-white mb-3">
              Never Miss a Trend
            </h2>
            <p className="text-white/75 text-sm sm:text-base leading-relaxed mb-7">
              Get the latest style guides, trend reports, and exclusive offers delivered straight to your inbox. No spam — just style.
            </p>

            {subscribed ? (
              <div className="inline-flex items-center gap-2.5 bg-white/20 border border-white/30 text-white px-6 py-3.5 rounded-2xl text-sm font-semibold">
                <div className="w-5 h-5 rounded-full bg-white/30 flex items-center justify-center">
                  <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
                You're subscribed! Look out for our next edition.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  required
                  className="flex-1 px-4 py-3.5 rounded-xl bg-white/15 border border-white/25 text-white placeholder-white/50 text-sm focus:outline-none focus:border-white/60 focus:bg-white/20 transition-all"
                />
                <button
                  type="submit"
                  className="px-6 py-3.5 bg-white text-primary-700 font-bold text-sm rounded-xl hover:bg-white/90 transition-colors whitespace-nowrap flex items-center justify-center gap-2 shadow-lg"
                >
                  Subscribe <ArrowRight size={15} strokeWidth={2.5} />
                </button>
              </form>
            )}
            <p className="text-white/45 text-xs mt-4">
              Join 12,000+ fashion lovers. Unsubscribe anytime.
            </p>
          </div>
        </div>

        {/* Tags Cloud */}
        <div className="mt-12">
          <h3 className="font-display text-lg font-bold text-dark-900 mb-4">Explore Topics</h3>
          <div className="flex flex-wrap gap-2">
            {['Summer', 'Trends', 'Style Tips', 'Capsule Wardrobe', 'Sustainability', 'Streetwear', 'Color Theory', 'Guides', 'Accessories', 'Denim', 'Festive', 'Workwear'].map(tag => (
              <button
                key={tag}
                onClick={() => {
                  if (CATEGORIES.includes(tag)) setActiveCategory(tag);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-dark-200 text-dark-600 text-xs font-medium hover:border-primary-400 hover:text-primary-700 hover:bg-primary-50 transition-all"
              >
                <Tag size={10} strokeWidth={2} />
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Blog;
