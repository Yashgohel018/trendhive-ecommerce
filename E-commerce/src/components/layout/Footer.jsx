// src/components/layout/Footer.jsx
import { Link } from 'react-router-dom';
import {
  ShoppingBag, Mail, Phone, MapPin,
  ArrowRight, Shield, RefreshCw, Headphones, Truck
} from 'lucide-react';


const footerLinks = {
  Company: [
    { label: 'About Us', href: '/about' },
    { label: 'Careers', href: '/careers' },
    { label: 'Press', href: '/press' },
    { label: 'Sustainability', href: '/sustainability' },
    { label: 'Blog', href: '/blog' },
  ],
  Help: [
    { label: 'FAQs', href: '/faq' },
    { label: 'Shipping Policy', href: '/shipping' },
    { label: 'Returns Policy', href: '/returns' },
    { label: 'Track Order', href: '/track' },
    { label: 'Size Guide', href: '/size-guide' },
  ],
  Shop: [
    { label: 'New Arrivals', href: '/products?new=true' },
    { label: 'Best Sellers', href: '/products?sort=popular' },
    { label: 'Sale', href: '/products?discount=20' },
    { label: 'Brands', href: '/brands' },
    { label: 'Gift Cards', href: '/gift-cards' },
  ],
};

const trustBadges = [
  { icon: Truck, label: 'Free Shipping', sub: 'Orders above ₹999' },
  { icon: RefreshCw, label: 'Easy Returns', sub: '30-day return window' },
  { icon: Shield, label: '100% Authentic', sub: 'Genuine products only' },
  { icon: Headphones, label: '24/7 Support', sub: 'We\'re here to help' },
];




const Footer = () => {
  return (
    <footer className="bg-dark-950 text-white">

      {/* Trust Badges */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {trustBadges.map(({ icon: Icon, label, sub }) => (
              <div key={label} className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-600/20 flex items-center justify-center flex-shrink-0">
                  <Icon size={18} className="text-primary-400" strokeWidth={1.75} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{label}</p>
                  <p className="text-xs text-dark-400 mt-0.5">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">

          {/* Brand Column */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 w-fit">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-black to-neutral-800 flex items-center justify-center shadow-lg">
                <ShoppingBag size={18} strokeWidth={2} className="text-white" />
              </div>
              <span className="font-display font-bold text-2xl tracking-tight">
                Trend<span className="text-primary-400">Hive</span>
              </span>
            </Link>

            <p className="text-dark-400 text-sm leading-relaxed max-w-xs">
              India's premium fashion destination. Discover curated styles from top brands delivered to your door.
            </p>

            {/* Contact */}
            <div className="flex flex-col gap-3">
              {[
                { icon: Mail, text: 'support@trendhive.com' },
                { icon: Phone, text: '+91 9737362307' },
                { icon: MapPin, text: 'Surat, Gujarat, India' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3 text-sm text-dark-400">
                  <Icon size={14} className="text-primary-400 flex-shrink-0" strokeWidth={1.75} />
                  {text}
                </div>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h4 className="text-sm font-semibold text-white uppercase tracking-widest mb-5">
                {heading}
              </h4>
              <ul className="flex flex-col gap-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.href}
                      className="text-sm text-dark-400 hover:text-white transition-colors duration-150 flex items-center gap-1.5 group"
                    >
                      <ArrowRight
                        size={12}
                        className="text-primary-500 opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all duration-150"
                      />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter */}
        <div className="mt-12 pt-10 border-t border-white/10">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
            <div>
              <h4 className="text-lg font-display font-semibold">Stay in the loop</h4>
              <p className="text-dark-400 text-sm mt-1">Get exclusive deals & new arrival alerts in your inbox.</p>
            </div>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="flex gap-2 w-full md:w-auto"
            >
              <div className="relative flex-1 md:w-72">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-500" strokeWidth={1.75} />
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full pl-9 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-dark-500 focus:outline-none focus:border-primary-500 focus:bg-white/10 transition-all"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors flex-shrink-0 flex items-center gap-2"
              >
                Subscribe
                <ArrowRight size={14} />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-dark-500">
            &copy; {new Date().getFullYear()} TrendHive. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            {[
              { text: 'Privacy Policy', to: '/privacy' },
              { text: 'Terms of Service', to: '/terms' },
              { text: 'Cookie Policy', to: '/cookies' },
            ].map(({ text, to }) => (
              <Link key={text} to={to} className="text-xs text-dark-500 hover:text-white transition-colors">
                {text}
              </Link>
            ))}
          </div>
          {/* Payment icons */}
          <div className="flex items-center gap-2">
            {['Visa', 'MC', 'UPI', 'RZP', 'PayPal'].map((p) => (
              <span key={p} className="px-2 py-1 rounded bg-white/5 text-[10px] text-dark-400 font-medium border border-white/10">
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
