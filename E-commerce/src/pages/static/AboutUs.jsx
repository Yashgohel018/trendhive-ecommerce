// src/pages/static/AboutUs.jsx
import { Link } from 'react-router-dom';
import { ShoppingBag, Heart, Leaf, Shield, Sparkles, ArrowRight, Star, Users, Package, Award } from 'lucide-react';
import usePageMeta from '../../hooks/usePageMeta';

const stats = [
  { icon: Users,   value: '50,000+', label: 'Happy Customers'    },
  { icon: Package, value: '500+',    label: 'Brand Partners'      },
  { icon: Star,    value: '4.8/5',   label: 'Average Rating'      },
  { icon: Award,   value: '3+',      label: 'Years of Excellence' },
];

const values = [
  {
    icon: Heart,
    color: 'bg-rose-50 text-rose-600',
    title: 'Customer First',
    desc: 'Every decision we make starts with the question: does this make our customers happier? From free returns to 24/7 support, your satisfaction is our measure of success.',
  },
  {
    icon: Shield,
    color: 'bg-blue-50 text-blue-600',
    title: '100% Authentic',
    desc: 'We partner only with verified brands and authorised distributors. Every product on TrendHive is genuine — guaranteed. No counterfeits. No compromises.',
  },
  {
    icon: Leaf,
    color: 'bg-green-50 text-green-600',
    title: 'Sustainability',
    desc: 'Fashion shouldn\'t cost the Earth. We\'re committed to eco-friendly packaging, carbon-neutral shipping, and actively promoting brands that share our green values.',
  },
  {
    icon: Sparkles,
    color: 'bg-amber-50 text-amber-600',
    title: 'Curated Style',
    desc: 'Our team of fashion editors hand-picks every collection, ensuring you discover only the most trend-forward, quality pieces — not an overwhelming catalogue of everything.',
  },
];

const team = [
  { name: 'Priya Sharma',  role: 'CEO & Co-Founder',       img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&q=80' },
  { name: 'Arjun Mehta',   role: 'CTO & Co-Founder',       img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80' },
  { name: 'Neha Kapoor',   role: 'Head of Merchandising',  img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80' },
  { name: 'Rohan Das',     role: 'Head of Operations',     img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&q=80' },
];

const AboutUs = () => {
  usePageMeta('About Us', 'Learn about TrendHive — India\'s premium fashion destination and our mission to make authentic fashion accessible to all.');
  return (
    <div className="min-h-screen">

      {/* Hero */}
      <div className="relative bg-gradient-to-br from-dark-950 via-primary-950 to-dark-900 py-24 px-4 overflow-hidden">
        <div className="aboutus-hero-bg absolute inset-0 opacity-10" />
        <div className="absolute inset-0 bg-gradient-to-br from-dark-950/90 to-primary-950/80" />
        <div className="relative max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary-500/30 text-primary-400 text-xs font-semibold mb-6">
            <ShoppingBag size={12} strokeWidth={2} />
            Our Story
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
            Fashion That Moves<br />
            <span className="text-primary-400">With You</span>
          </h1>
          <p className="text-dark-300 text-lg leading-relaxed max-w-2xl mx-auto">
            TrendHive was born from a simple belief — that premium fashion should be accessible, authentic, and effortless. We started in 2022 with a laptop and a dream. Today, we serve over 50,000 happy customers across India.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-white border-b border-dark-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map(({ icon: Icon, value, label }) => (
              <div key={label} className="text-center">
                <div className="w-12 h-12 rounded-2xl bg-primary-50 flex items-center justify-center mx-auto mb-3">
                  <Icon size={22} className="text-primary-600" strokeWidth={1.75} />
                </div>
                <p className="font-display text-3xl font-bold text-dark-950">{value}</p>
                <p className="text-sm text-dark-500 mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mission */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-primary-600 mb-3">Our Mission</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-dark-950 mb-6 leading-tight">
              Making Great Fashion<br />Truly Accessible
            </h2>
            <p className="text-dark-500 text-base leading-relaxed mb-4">
              We believe style is personal — and that everyone deserves access to quality fashion without overpriced intermediaries or counterfeit risks. TrendHive cuts through the noise to deliver only the best, verified pieces to your doorstep.
            </p>
            <p className="text-dark-500 text-base leading-relaxed mb-8">
              From everyday essentials to runway-inspired statement pieces, our curated catalogue spans Men, Women, Kids, Footwear, and Accessories — all from brands you know and trust.
            </p>
            <Link to="/products" className="btn-primary inline-flex items-center gap-2">
              Explore Collections <ArrowRight size={16} />
            </Link>
          </div>
          <div className="relative rounded-3xl overflow-hidden h-80 md:h-96">
            <img
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&q=80"
              alt="TrendHive store"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-dark-950/30 to-transparent" />
          </div>
        </div>
      </div>

      {/* Values */}
      <div className="bg-dark-50/50 py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-dark-950 mb-3">What We Stand For</h2>
            <p className="text-dark-500 max-w-xl mx-auto">Our values aren't just words on a wall — they drive every product we stock, every policy we set, and every interaction we have.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map(({ icon: Icon, color, title, desc }) => (
              <div key={title} className="card p-6">
                <div className={`w-12 h-12 rounded-2xl ${color} flex items-center justify-center mb-4`}>
                  <Icon size={22} strokeWidth={1.75} />
                </div>
                <h3 className="font-display font-bold text-dark-900 text-lg mb-2">{title}</h3>
                <p className="text-dark-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Team */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-14">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-dark-950 mb-3">Meet the Team</h2>
          <p className="text-dark-500">The people behind TrendHive's obsession with quality and style.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {team.map(({ name, role, img }) => (
            <div key={name} className="text-center group">
              <div className="w-full aspect-square rounded-3xl overflow-hidden mb-4 ring-2 ring-transparent group-hover:ring-primary-300 transition-all duration-300">
                <img src={img} alt={name} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
              </div>
              <p className="font-display font-bold text-dark-900">{name}</p>
              <p className="text-sm text-dark-500 mt-0.5">{role}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 py-16 px-4 text-center">
        <h2 className="font-display text-3xl font-bold text-white mb-3">Ready to Discover Your Style?</h2>
        <p className="text-white/80 mb-8 max-w-md mx-auto">Join 50,000+ TrendHive customers who've elevated their wardrobe.</p>
        <Link to="/products" className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-primary-700 font-bold hover:bg-white/90 transition-colors shadow-xl">
          Shop Now <ArrowRight size={18} />
        </Link>
      </div>
    </div>
  );
};

export default AboutUs;
