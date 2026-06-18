// src/components/home/CategoryRow.jsx
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Icon from '../ui/Icon';
import { categories } from '../../data/mockData';

const CategoryRow = () => {
  return (
    <section className="py-14 bg-white dark:bg-dark-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Heading */}
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="section-title">Shop by Category</h2>
            <p className="section-subtitle">Find exactly what you're looking for</p>
          </div>
          <Link
            to="/products"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-dark-600 dark:text-[#888888] hover:text-dark-950 dark:hover:text-[#e0e0e0] transition-colors group"
          >
            View All
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Category Grid */}
        <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-8 gap-3 md:gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className="group flex flex-col items-center gap-3"
            >
              {/* Icon Card */}
              <div
                className={`
                  w-full aspect-square rounded-2xl border ${cat.color} ${cat.hoverColor}
                  dark:bg-[#1e1e1e] dark:border-[#2d2d2d] dark:text-[#a0a0a0]
                  ${cat.darkHoverColor}
                  flex items-center justify-center
                  transition-all duration-200
                  group-hover:scale-105 group-hover:shadow-md dark:group-hover:shadow-black/40
                `}
              >
                <Icon name={cat.icon} size={28} strokeWidth={1.5} />
              </div>
              {/* Label */}
              <span className="text-xs sm:text-sm font-medium text-dark-700 dark:text-[#888888] group-hover:text-dark-950 dark:group-hover:text-[#e0e0e0] transition-colors text-center leading-tight">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoryRow;
