// src/components/home/Testimonials.jsx
import { useState } from 'react';
import { Star, ChevronLeft, ChevronRight, Quote, BadgeCheck } from 'lucide-react';
import { testimonials } from '../../data/mockData';

const Testimonials = () => {
  const [current, setCurrent] = useState(0);

  const next = () => setCurrent((c) => (c + 1) % testimonials.length);
  const prev = () => setCurrent((c) => (c - 1 + testimonials.length) % testimonials.length);

  return (
    <section className="py-16 bg-gradient-to-br from-primary-50 via-white to-neutral-100/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="section-title">What Our Customers Say</h2>
          <p className="section-subtitle mx-auto max-w-md mt-2">
            Real reviews from real shoppers — unfiltered and verified.
          </p>
        </div>

        {/* Desktop: 3 cards side by side */}
        <div className="hidden md:grid md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <TestimonialCard key={t.id} testimonial={t} featured={i === 1} />
          ))}
        </div>

        {/* Mobile: single card carousel */}
        <div className="md:hidden">
          <div className="overflow-hidden">
            <div
              key={current}
              className="animate-fade-in"
            >
              <TestimonialCard testimonial={testimonials[current]} featured />
            </div>
          </div>
          <div className="flex items-center justify-center gap-4 mt-6">
            <button onClick={prev} className="w-9 h-9 rounded-full border border-dark-200 flex items-center justify-center hover:border-primary-400 hover:text-primary-600 transition-colors">
              <ChevronLeft size={16} />
            </button>
            <div className="flex gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`w-2 h-2 rounded-full transition-all duration-200 ${
                    i === current ? 'bg-primary-600 w-5' : 'bg-dark-200'
                  }`}
                />
              ))}
            </div>
            <button onClick={next} className="w-9 h-9 rounded-full border border-dark-200 flex items-center justify-center hover:border-primary-400 hover:text-primary-600 transition-colors">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Stats row */}
        <div className="mt-14 grid grid-cols-3 gap-6 border-t border-primary-100 pt-10">
          {[
            { value: '50K+',  label: 'Happy Customers' },
            { value: '4.8',   label: 'Average Rating'  },
            { value: '98%',   label: 'Satisfaction Rate'},
          ].map(({ value, label }) => (
            <div key={label} className="text-center">
              <p className="text-3xl font-display font-bold text-gradient">{value}</p>
              <p className="text-sm text-dark-500 mt-1">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const TestimonialCard = ({ testimonial: t, featured }) => (
  <div
    className={`relative rounded-3xl p-6 flex flex-col gap-4 transition-all duration-300 ${
      featured
        ? 'bg-white shadow-card-hover ring-2 ring-primary-200 scale-105 origin-center'
        : 'bg-white/60 shadow-card hover:shadow-card-hover'
    }`}
  >
    {/* Quote icon */}
    <Quote size={24} className="text-primary-200" strokeWidth={1.5} />

    {/* Stars */}
    <div className="flex gap-1">
      {Array.from({ length: t.rating }).map((_, i) => (
        <Star key={i} size={14} className="text-amber-400" fill="currentColor" />
      ))}
    </div>

    {/* Review text */}
    <p className="text-dark-700 text-sm leading-relaxed flex-1">"{t.text}"</p>

    {/* Product */}
    <p className="text-xs text-primary-600 font-semibold">Purchased: {t.product}</p>

    {/* Reviewer */}
    <div className="flex items-center gap-3 pt-3 border-t border-dark-100">
      <img
        src={t.avatar}
        alt={t.name}
        className="w-9 h-9 rounded-full object-cover ring-2 ring-primary-100"
        loading="lazy"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-sm font-semibold text-dark-900 truncate">{t.name}</p>
          {t.verified && (
            <BadgeCheck size={13} className="text-primary-600 flex-shrink-0" strokeWidth={2} />
          )}
        </div>
        <p className="text-xs text-dark-400">{t.location}</p>
      </div>
    </div>
  </div>
);

export default Testimonials;
