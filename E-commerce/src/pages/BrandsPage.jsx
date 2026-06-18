// src/pages/BrandsPage.jsx
import { Link } from 'react-router-dom';
import { ArrowRight, Star, ShieldCheck, Sparkles } from 'lucide-react';
import usePageMeta from '../hooks/usePageMeta';
import { products } from '../data/mockData';

// Derive unique brands with stats from product data
const buildBrandList = () => {
  const map = {};
  products.forEach((p) => {
    if (!map[p.brand]) {
      map[p.brand] = { name: p.brand, productCount: 0, avgRating: 0, totalRating: 0, image: p.image };
    }
    map[p.brand].productCount++;
    map[p.brand].totalRating += p.rating;
    map[p.brand].avgRating = +(map[p.brand].totalRating / map[p.brand].productCount).toFixed(1);
  });
  return Object.values(map).sort((a, b) => b.productCount - a.productCount);
};

const brands = buildBrandList();

const BrandsPage = () => {
  usePageMeta('Brands', 'Shop your favourite brands at TrendHive. Arrow, Zara, Nike, Levi\'s and more — all authentic, all at great prices.');

  return (
    <div className="min-h-screen pb-20">

      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-dark-950 via-primary-950 to-dark-900 py-20 px-4">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-primary-600/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-neutral-600/10 blur-3xl pointer-events-none" />
        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary-500/30 text-primary-400 text-xs font-semibold mb-6">
            <Sparkles size={12} strokeWidth={2} />
            Official Brand Store
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mb-4">
            Shop by Brand
          </h1>
          <p className="text-dark-300 text-lg max-w-xl mx-auto">
            Discover your favourite labels — every product 100% authentic and backed by TrendHive's quality guarantee.
          </p>
        </div>
      </div>

      {/* Trust strip */}
      <div className="bg-primary-600 py-3 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-center gap-x-10 gap-y-1">
          {[
            { icon: ShieldCheck, label: '100% Authentic'          },
            { icon: Star,        label: 'Verified Brand Stores'   },
            { icon: ArrowRight,  label: 'New Collections Weekly'  },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2 text-white text-sm font-medium">
              <Icon size={14} strokeWidth={2} />
              {label}
            </div>
          ))}
        </div>
      </div>

      {/* Brand grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
          {brands.map((brand) => (
            <Link
              key={brand.name}
              to={`/products?brand=${encodeURIComponent(brand.name)}`}
              className="group card p-5 flex flex-col items-center text-center gap-3 hover:-translate-y-1 transition-all duration-200"
            >
              {/* Brand logo (using product image as avatar) */}
              <div className="w-20 h-20 rounded-2xl overflow-hidden ring-2 ring-dark-100 group-hover:ring-primary-300 transition-all duration-200 shadow-sm">
                <img
                  src={brand.image}
                  alt={brand.name}
                  className="w-full h-full object-cover object-top"
                  loading="lazy"
                />
              </div>
              <div>
                <p className="font-display font-bold text-dark-900 text-base">{brand.name}</p>
                <p className="text-xs text-dark-400 mt-0.5">{brand.productCount} products</p>
                <div className="flex items-center justify-center gap-1 mt-1">
                  <Star size={11} className="text-amber-400" fill="currentColor" />
                  <span className="text-xs font-medium text-dark-600">{brand.avgRating}</span>
                </div>
              </div>
              <span className="text-xs text-primary-600 font-semibold flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                Shop now <ArrowRight size={11} />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BrandsPage;
