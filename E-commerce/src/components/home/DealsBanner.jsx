// src/components/home/DealsBanner.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Clock, ArrowRight, Zap } from 'lucide-react';
import ProductCard from '../product/ProductCard';
import { dealProducts } from '../../data/mockData';

// Deal ends 24h from midnight today
const getDealEnd = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(0, 0, 0, 0);
  return d;
};

const useCountdown = (targetDate) => {
  const calc = () => {
    const diff = Math.max(0, targetDate - Date.now());
    return {
      h: Math.floor(diff / 3600000),
      m: Math.floor((diff % 3600000) / 60000),
      s: Math.floor((diff % 60000) / 1000),
    };
  };
  const [time, setTime] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setTime(calc()), 1000);
    return () => clearInterval(id);
  }, []);
  return time;
};

const TimeUnit = ({ value, label }) => (
  <div className="flex flex-col items-center">
    <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-dark-900 flex items-center justify-center shadow-inner">
      <span className="text-white font-display text-xl md:text-2xl font-bold tabular-nums">
        {String(value).padStart(2, '0')}
      </span>
    </div>
    <span className="text-[10px] text-dark-400 mt-1 uppercase tracking-wider font-medium">{label}</span>
  </div>
);

const DealsBanner = () => {
  const dealEnd = getDealEnd();
  const { h, m, s } = useCountdown(dealEnd);

  return (
    <section className="py-14 bg-gradient-to-b from-dark-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-10">
          <div className="flex items-start gap-3">
            <div className="w-1 h-8 rounded-full bg-red-500 mt-1 flex-shrink-0" />
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Zap size={16} className="text-red-500" strokeWidth={2.5} fill="currentColor" />
                <span className="text-xs font-bold text-red-500 uppercase tracking-widest">Flash Sale</span>
              </div>
              <h2 className="section-title">Deals of the Day</h2>
              <p className="section-subtitle">Unbeatable prices — today only</p>
            </div>
          </div>

          {/* Countdown */}
          <div className="flex flex-col items-start sm:items-end gap-2">
            <div className="flex items-center gap-1.5 text-xs text-dark-500 font-medium">
              <Clock size={13} strokeWidth={2} />
              Ends in:
            </div>
            <div className="flex items-end gap-2">
              <TimeUnit value={h} label="Hrs"  />
              <span className="text-2xl font-bold text-dark-400 mb-5">:</span>
              <TimeUnit value={m} label="Min"  />
              <span className="text-2xl font-bold text-dark-400 mb-5">:</span>
              <TimeUnit value={s} label="Sec"  />
            </div>
          </div>
        </div>

        {/* Deal products */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-5">
          {dealProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* View all */}
        <div className="mt-8 text-center">
          <Link
            to="/products?discount=30"
            className="btn-dark"
          >
            View All Deals
            <ArrowRight size={16} className="flex-shrink-0" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default DealsBanner;
