// src/components/product/ProductFilters.jsx
import { useState } from 'react';
import { ChevronDown, ChevronUp, X, SlidersHorizontal, Check } from 'lucide-react';

export const FILTERS = {
  Category: ['Men', 'Women', 'Kids', 'Footwear', 'Accessories', 'Ethnic', 'Sports', 'Luxury'],
  Brand: ['Arrow', 'Zara', 'Nike', 'Levi\'s', 'H&M', 'Coach', 'Adidas', 'Fabindia', 'Uniqlo', 'Raymond'],
  Size: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '28', '30', '32', '34', '7', '8', '9', '10', '11'],
  Rating: ['4 & above', '3 & above', '2 & above'],
};

export const PRICE_RANGES = [
  { label: 'Under ₹500',        min: 0,    max: 500   },
  { label: '₹500 – ₹1,000',    min: 500,  max: 1000  },
  { label: '₹1,000 – ₹2,500',  min: 1000, max: 2500  },
  { label: '₹2,500 – ₹5,000',  min: 2500, max: 5000  },
  { label: '₹5,000 – ₹10,000', min: 5000, max: 10000 },
  { label: 'Above ₹10,000',    min: 10000,max: Infinity },
];

export const COLORS = [
  { name: 'Black',  hex: '#111111' },
  { name: 'White',  hex: '#F5F5F5' },
  { name: 'Navy',   hex: '#1C3A5E' },
  { name: 'Red',    hex: '#DC2626' },
  { name: 'Green',  hex: '#16A34A' },
  { name: 'Yellow', hex: '#CA8A04' },
  { name: 'Pink',   hex: '#DB2777' },
  { name: 'Grey',   hex: '#6B7280' },
];

const AccordionSection = ({ title, children, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-dark-100 last:border-none py-1">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between py-3.5 text-sm font-bold text-dark-900 hover:text-dark-700 transition-colors"
      >
        <span>{title}</span>
        {open
          ? <ChevronUp size={15} className="text-dark-400" />
          : <ChevronDown size={15} className="text-dark-400" />
        }
      </button>
      {open && <div className="pb-4 animate-fade-in">{children}</div>}
    </div>
  );
};

// Custom Checkbox Component for premium look
const CustomCheckbox = ({ checked, onChange, label }) => (
  <label className="flex items-center gap-3 cursor-pointer group select-none py-1.5 w-full">
    <input
      type="checkbox"
      checked={checked}
      onChange={onChange}
      className="sr-only"
    />
    <div className={`w-[18px] h-[18px] rounded-md border flex items-center justify-center transition-all duration-150 flex-shrink-0 ${
      checked
        ? 'bg-primary-600 border-primary-600 text-white shadow-sm shadow-primary-200'
        : 'border-dark-300 bg-white group-hover:border-dark-400'
    }`}>
      {checked && <Check size={11} strokeWidth={4} />}
    </div>
    <span className={`text-sm transition-colors leading-none ${
      checked ? 'text-dark-950 font-semibold' : 'text-dark-600 group-hover:text-dark-900'
    }`}>
      {label}
    </span>
  </label>
);

// Custom Radio Component for premium price range selector
const CustomRadio = ({ checked, onClick, label }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex items-center gap-3 w-full text-left py-2 group select-none"
  >
    <div className={`w-[18px] h-[18px] rounded-full border flex items-center justify-center transition-all duration-150 flex-shrink-0 ${
      checked
        ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
        : 'border-dark-300 bg-white group-hover:border-dark-400'
    }`}>
      {checked && <div className="w-1.5 h-1.5 rounded-full bg-white animate-scale-in" />}
    </div>
    <span className={`text-sm transition-colors leading-none ${
      checked ? 'text-dark-950 font-semibold' : 'text-dark-600 group-hover:text-dark-900'
    }`}>
      {label}
    </span>
  </button>
);

const ProductFilters = ({ filters, onChange, onClear, activeCount, hideHeader = false }) => {
  const toggle = (key, value) => {
    const current = filters[key] || [];
    const updated = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value];
    onChange({ ...filters, [key]: updated });
  };

  const setPriceRange = (range) => {
    const isSame =
      filters.priceMin === range.min && filters.priceMax === range.max;
    onChange({
      ...filters,
      priceMin: isSame ? null : range.min,
      priceMax: isSame ? null : range.max,
    });
  };

  return (
    <aside className="w-full">
      {/* Header (Hidden on Mobile Drawer to avoid duplication) */}
      {!hideHeader && (
        <div className="flex items-center justify-between mb-5 pb-3 border-b border-dark-100">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={15} className="text-dark-700" strokeWidth={2} />
            <h3 className="font-sans text-sm font-bold text-dark-900 uppercase tracking-wider">Filters</h3>
            {activeCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-primary-600 text-white text-[10px] font-bold flex items-center justify-center">
                {activeCount}
              </span>
            )}
          </div>
          {activeCount > 0 && (
            <button
              onClick={onClear}
              className="text-xs text-primary-600 hover:text-primary-700 font-bold flex items-center gap-1 transition-colors"
            >
              <X size={12} strokeWidth={2.5} />
              Clear All
            </button>
          )}
        </div>
      )}

      {/* Discount toggle (Premium Row Styling) */}
      <div className="mb-4 pb-4 border-b border-dark-100">
        <label className="flex items-center justify-between cursor-pointer group select-none py-1">
          <span className="text-sm font-bold text-dark-900 group-hover:text-dark-700 transition-colors">
            On Sale Only
          </span>
          <input
            type="checkbox"
            checked={filters.onSale}
            onChange={() => onChange({ ...filters, onSale: !filters.onSale })}
            className="sr-only"
          />
          <div
            className={`w-[38px] h-[22px] rounded-full transition-colors duration-200 flex items-center px-[3px] ${
              filters.onSale ? 'bg-primary-600' : 'bg-dark-200'
            }`}
          >
            <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
              filters.onSale ? 'translate-x-4' : 'translate-x-0'
            }`} />
          </div>
        </label>
      </div>

      {/* Category Accordion */}
      <AccordionSection title="Category" defaultOpen>
        <div className="flex flex-col gap-1 mt-1">
          {FILTERS.Category.map(cat => (
            <CustomCheckbox
              key={cat}
              checked={(filters.Category || []).includes(cat)}
              onChange={() => toggle('Category', cat)}
              label={cat}
            />
          ))}
        </div>
      </AccordionSection>

      {/* Price Range Accordion */}
      <AccordionSection title="Price Range" defaultOpen>
        <div className="flex flex-col gap-1 mt-1">
          {PRICE_RANGES.map(range => {
            const active = filters.priceMin === range.min && filters.priceMax === range.max;
            return (
              <CustomRadio
                key={range.label}
                checked={active}
                onClick={() => setPriceRange(range)}
                label={range.label}
              />
            );
          })}
        </div>
      </AccordionSection>

      {/* Brand Accordion */}
      <AccordionSection title="Brand">
        <div className="flex flex-col gap-1 mt-1 max-h-48 overflow-y-auto pr-1.5 scrollbar-hide">
          {FILTERS.Brand.map(brand => (
            <CustomCheckbox
              key={brand}
              checked={(filters.Brand || []).includes(brand)}
              onChange={() => toggle('Brand', brand)}
              label={brand}
            />
          ))}
        </div>
      </AccordionSection>

      {/* Size Accordion */}
      <AccordionSection title="Size">
        <div className="flex flex-wrap gap-2 mt-1.5">
          {FILTERS.Size.map(size => {
            const active = (filters.Size || []).includes(size);
            return (
              <button
                key={size}
                onClick={() => toggle('Size', size)}
                className={`min-w-[42px] h-10 px-3 rounded-xl text-xs font-bold border transition-all duration-200 ${
                  active
                    ? 'bg-dark-950 border-dark-950 text-white shadow-md shadow-dark-950/10'
                    : 'bg-white border-dark-200 text-dark-700 hover:border-dark-400 hover:text-dark-950'
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </AccordionSection>

      {/* Color Accordion */}
      <AccordionSection title="Color">
        <div className="flex flex-wrap gap-3 mt-1.5">
          {COLORS.map(({ name, hex }) => {
            const active = (filters.Color || []).includes(name);
            return (
              <button
                key={name}
                onClick={() => toggle('Color', name)}
                title={name}
                className={`w-7.5 h-7.5 rounded-full border transition-all duration-200 hover:scale-110 flex items-center justify-center ${
                  active
                    ? 'border-dark-950 ring-2 ring-dark-950/20'
                    : 'border-dark-200 hover:border-dark-400'
                }`}
                style={{ width: '28px', height: '28px', backgroundColor: hex }}
              >
                {active && (
                  <div className={`w-1.5 h-1.5 rounded-full ${
                    name.toLowerCase() === 'white' ? 'bg-dark-950' : 'bg-white'
                  }`} />
                )}
              </button>
            );
          })}
        </div>
      </AccordionSection>

      {/* Rating Accordion */}
      <AccordionSection title="Customer Rating">
        <div className="flex flex-col gap-1 mt-1">
          {FILTERS.Rating.map(r => (
            <CustomCheckbox
              key={r}
              checked={(filters.Rating || []).includes(r)}
              onChange={() => toggle('Rating', r)}
              label={r}
            />
          ))}
        </div>
      </AccordionSection>
    </aside>
  );
};

export default ProductFilters;
