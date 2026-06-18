// src/components/home/ProductSection.jsx
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from '../product/ProductCard';

const ProductSection = ({
  title,
  subtitle,
  products = [],
  viewAllLink = '/products',
  viewAllLabel = 'View All',
  columns = 4,
  scrollable = false,
  accentColor = 'bg-primary-600',
}) => {
  const scrollRef = useRef(null);

  const scroll = (dir) => {
    if (!scrollRef.current) return;
    const amount = scrollRef.current.offsetWidth * 0.75;
    scrollRef.current.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' });
  };

  const gridClass = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 sm:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
    5: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5',
    6: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6',
  }[columns] || 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4';

  return (
    <section className="py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex items-end justify-between mb-7">
          <div className="flex items-start gap-3">
            <div className={`w-1 h-8 rounded-full ${accentColor} mt-1 flex-shrink-0`} />
            <div>
              <h2 className="section-title">{title}</h2>
              {subtitle && <p className="section-subtitle">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {scrollable && (
              <>
                <button
                  onClick={() => scroll('left')}
                  className="w-8 h-8 rounded-full border border-dark-200 hover:border-primary-400 hover:text-primary-600 flex items-center justify-center text-dark-500 transition-all duration-150"
                  aria-label="Scroll left"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={() => scroll('right')}
                  className="w-8 h-8 rounded-full border border-dark-200 hover:border-primary-400 hover:text-primary-600 flex items-center justify-center text-dark-500 transition-all duration-150"
                  aria-label="Scroll right"
                >
                  <ChevronRight size={16} />
                </button>
              </>
            )}
            <Link
              to={viewAllLink}
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:text-primary-700 transition-colors group"
            >
              {viewAllLabel}
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Products */}
        {scrollable ? (
          <div
            ref={scrollRef}
            className="flex gap-4 overflow-x-auto scrollbar-hide pb-2"
          >
            {products.map((product) => (
              <div key={product.id} className="w-52 sm:w-60 flex-shrink-0">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        ) : (
          <div className={`grid ${gridClass} gap-4 md:gap-6`}>
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Mobile View All */}
        <div className="sm:hidden mt-6 flex justify-center">
          <Link to={viewAllLink} className="btn-secondary text-sm whitespace-nowrap">
            {viewAllLabel}
            <ArrowRight size={14} className="ml-2 flex-shrink-0" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ProductSection;
