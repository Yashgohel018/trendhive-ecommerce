// src/pages/Home.jsx
import HeroBanner      from '../components/home/HeroBanner';
import CategoryRow     from '../components/home/CategoryRow';
import ProductSection  from '../components/home/ProductSection';
import DealsBanner     from '../components/home/DealsBanner';
import Testimonials    from '../components/home/Testimonials';
import NewsletterSection from '../components/home/NewsletterSection';
import usePageMeta from '../hooks/usePageMeta';

import {
  featuredProducts,
  newArrivals,
  bestSellers,
  trendingProducts,
} from '../data/mockData';

const Home = () => {
  usePageMeta(null, 'Shop the latest fashion trends at TrendHive. Free shipping above ₹999. 100% authentic products guaranteed.');
  return (
    <main>
      {/* 1. Hero */}
      <HeroBanner />

      {/* 2. Categories */}
      <CategoryRow />

      {/* 3. Featured Products */}
      <div className="bg-white">
        <ProductSection
          title="Featured Products"
          subtitle="Handpicked by our style team"
          products={featuredProducts}
          viewAllLink="/products?featured=true"
          columns={4}
          accentColor="bg-primary-600"
        />
      </div>

      {/* Divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-dark-200 to-transparent mx-6 sm:mx-16 my-2" />

      {/* 4. New Arrivals */}
      <div className="bg-white">
        <ProductSection
          title="New Arrivals"
          subtitle="Fresh in — first to know"
          products={newArrivals}
          viewAllLink="/products?new=true"
          viewAllLabel="See All New"
          columns={4}
          accentColor="bg-dark-950"
        />
      </div>

      {/* 5. Deals of the Day */}
      <DealsBanner />

      {/* 6. Best Sellers */}
      <div className="bg-white">
        <ProductSection
          title="Best Sellers"
          subtitle="What everyone's shopping right now"
          products={bestSellers}
          viewAllLink="/products?sort=popular"
          viewAllLabel="Shop Best Sellers"
          columns={4}
          accentColor="bg-dark-600"
        />
      </div>

      {/* Promo banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="relative rounded-3xl overflow-hidden h-52 sm:h-64">
          <img
            src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1400&q=80"
            alt="Summer Collection"
            className="absolute inset-0 w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-dark-950/80 to-transparent" />
          <div className="relative z-10 h-full flex items-center px-10">
            <div>
              <p className="text-white/60 text-sm font-semibold uppercase tracking-widest mb-2">Limited Time</p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mb-4">
                Women's Edit — Up to 40% Off
              </h3>
              <a
                href="/category/women"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-dark-950 text-sm font-semibold hover:bg-primary-50 transition-colors"
              >
                Shop Women
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 7. Trending */}
      <div className="bg-dark-50/50">
        <ProductSection
          title="Trending Now"
          subtitle="Style picks everyone's talking about"
          products={trendingProducts}
          viewAllLink="/products?sort=popular"
          viewAllLabel="View Trending"
          columns={4}
          scrollable={false}
          accentColor="bg-dark-400"
        />
      </div>

      {/* 8. Testimonials */}
      <Testimonials />

      {/* 9. Newsletter */}
      <NewsletterSection />
    </main>
  );
};

export default Home;
