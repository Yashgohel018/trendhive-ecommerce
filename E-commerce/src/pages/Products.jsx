// src/pages/Products.jsx
import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useParams } from 'react-router-dom';
import {
  SlidersHorizontal, X, ChevronDown, LayoutGrid, LayoutList,
  Search, ArrowUpDown, Package, Check, Percent, TrendingUp, Clock, Star,
  ArrowDownWideNarrow, ArrowUpNarrowWide, Heart, ShoppingBag
} from 'lucide-react';

import ProductCard from '../components/product/ProductCard';
import ProductFilters, { FILTERS, PRICE_RANGES, COLORS } from '../components/product/ProductFilters';
import { ProductSkeletonGrid } from '../components/product/ProductSkeleton';
import { products, categories } from '../data/mockData';
import { useShop } from '../context/ShopContext';
import usePageMeta from '../hooks/usePageMeta';

const SORT_OPTIONS = [
  { value: 'newest',         label: 'Newest First'      },
  { value: 'popular',        label: 'Most Popular'      },
  { value: 'rating',         label: 'Top Rated'         },
  { value: 'price_asc',      label: 'Price: Low to High'},
  { value: 'price_desc',     label: 'Price: High to Low'},
  { value: 'discount',       label: 'Biggest Discount'  },
];

const EMPTY_FILTERS = {
  Category: [], Brand: [], Size: [], Color: [], Rating: [],
  priceMin: null, priceMax: null, onSale: false,
};

const COLOR_MAP = {
  Black: ['#111111', '#000000', '#1a1a1a'],
  White: ['#f5f5f5', '#ffffff', '#f5f5dc', '#fafafa'],
  Navy: ['#1c3a5e', '#4169e1', '#000080', '#0000ff', '#1e3a8a', '#3b82f6'],
  Red: ['#dc2626', '#ff4500', '#ef4444', '#b91c1c'],
  Green: ['#16a34a', '#90ee90', '#22c55e', '#15803d'],
  Yellow: ['#ca8a04', '#eab308', '#facc15'],
  Pink: ['#db2777', '#ff69b4', '#ec4899', '#f472b6'],
  Grey: ['#6b7280', '#708090', '#9ca3af', '#f3f4f6'],
};

const countActiveFilters = (filters) => {
  return (
    (filters.Category?.length || 0) +
    (filters.Brand?.length    || 0) +
    (filters.Size?.length     || 0) +
    (filters.Color?.length    || 0) +
    (filters.Rating?.length   || 0) +
    (filters.priceMin !== null ? 1 : 0) +
    (filters.onSale ? 1 : 0)
  );
};

const applyFilters = (allProducts, filters) => {
  return allProducts.filter(p => {
    if (filters.Category?.length && !filters.Category.includes(p.category)) return false;
    if (filters.Brand?.length    && !filters.Brand.includes(p.brand))       return false;
    if (filters.Size?.length     && !filters.Size.some(s => p.sizes?.includes(s))) return false;
    if (filters.onSale           && !p.salePrice)                           return false;
    if (filters.priceMin !== null && p.salePrice < filters.priceMin)        return false;
    if (filters.priceMax !== null && p.salePrice > filters.priceMax)        return false;
    if (filters.Rating?.length) {
      const minRating = Math.min(...filters.Rating.map(r => parseFloat(r)));
      if (p.rating < minRating) return false;
    }
    if (filters.Color?.length) {
      const hasMatch = filters.Color.some(colorName => {
        const targetHexes = COLOR_MAP[colorName] || [];
        return p.colors?.some(hex => targetHexes.includes(hex.toLowerCase()) || targetHexes.includes(hex.toUpperCase()));
      });
      if (!hasMatch) return false;
    }
    return true;
  });
};

const applySort = (list, sort) => {
  const arr = [...list];
  switch (sort) {
    case 'price_asc':  return arr.sort((a, b) => a.salePrice - b.salePrice);
    case 'price_desc': return arr.sort((a, b) => b.salePrice - a.salePrice);
    case 'rating':     return arr.sort((a, b) => b.rating - a.rating);
    case 'discount':   return arr.sort((a, b) => b.discount - a.discount);
    case 'popular':    return arr.sort((a, b) => b.reviewCount - a.reviewCount);
    default:           return arr;
  }
};

const ITEMS_PER_PAGE = 12;

const MobileFilterOptionRow = ({ checked, onClick, label, count }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex items-center gap-3 py-4 w-full text-left select-none border-b border-dark-100/50 last:border-none group transition-colors"
  >
    <Check
      size={16}
      strokeWidth={3.5}
      className={`flex-shrink-0 transition-colors ${
        checked ? 'text-primary-600' : 'text-dark-200'
      }`}
    />
    <span className={`text-[14px] transition-colors leading-none ${
      checked ? 'text-dark-950 font-bold' : 'text-dark-600 group-hover:text-dark-900'
    }`}>
      {label}
    </span>
    {count !== undefined && (
      <span className="ml-auto text-xs text-dark-400 font-normal">
        {count}
      </span>
    )}
  </button>
);

const MobileColorOptionRow = ({ checked, onClick, name, hex, count }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex items-center gap-3 py-4 w-full text-left select-none border-b border-dark-100/50 last:border-none group transition-colors"
  >
    <Check
      size={16}
      strokeWidth={3.5}
      className={`flex-shrink-0 transition-colors ${
        checked ? 'text-primary-600' : 'text-dark-200'
      }`}
    />
    <div
      className="w-5 h-5 rounded-full border border-dark-200/80 flex-shrink-0 shadow-sm"
      style={{ backgroundColor: hex }}
    />
    <span className={`text-[14px] transition-colors leading-none ${
      checked ? 'text-dark-950 font-bold' : 'text-dark-600 group-hover:text-dark-900'
    }`}>
      {name}
    </span>
    {count !== undefined && (
      <span className="ml-auto text-xs text-dark-400 font-normal">
        {count}
      </span>
    )}
  </button>
);

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { slug } = useParams();

  // Dynamic page title based on category/search context
  const pageTitle = slug
    ? `${slug.charAt(0).toUpperCase() + slug.slice(1)} Collection`
    : searchParams.get('q')
    ? `Search: ${searchParams.get('q')}`
    : 'All Products';
  usePageMeta(pageTitle, `Shop ${pageTitle} at TrendHive. Best prices, free shipping above ₹999.`);

  const [filters,         setFilters]         = useState(EMPTY_FILTERS);
  const [sort,            setSort]            = useState('newest');
  const [page,            setPage]            = useState(1);
  const [loading,         setLoading]         = useState(true);
  const [mobileFilterOpen,setMobileFilterOpen]= useState(false);
  const [mobileSortOpen,  setMobileSortOpen]  = useState(false);
  const [mobileFilterTab, setMobileFilterTab] = useState('Category');
  const [sortOpen,        setSortOpen]        = useState(false);
  const [viewMode,        setViewMode]        = useState('grid'); // 'grid' | 'list'
  const [searchQuery,     setSearchQuery]     = useState('');

  // Mobile filters helper handlers
  const handleCheckboxToggle = (key, value) => {
    if (key === 'onSale') {
      handleFilterChange({ ...filters, onSale: !filters.onSale });
      return;
    }
    const current = filters[key] || [];
    const updated = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value];
    handleFilterChange({ ...filters, [key]: updated });
  };

  const handlePriceRangeSelect = (range) => {
    const isSame =
      filters.priceMin === range.min && filters.priceMax === range.max;
    handleFilterChange({
      ...filters,
      priceMin: isSame ? null : range.min,
      priceMax: isSame ? null : range.max,
    });
  };

  // Pre-fill filters from URL query params and category slug
  useEffect(() => {
    let initialCategory = null;
    if (slug) {
      const match = categories.find(c => c.slug === slug.toLowerCase());
      if (match) initialCategory = match.name;
    } else {
      const catParam = searchParams.get('category');
      if (catParam) {
        const match = categories.find(
          c => c.slug === catParam.toLowerCase() || c.name.toLowerCase() === catParam.toLowerCase()
        );
        if (match) initialCategory = match.name;
      }
    }

    const discount = searchParams.get('discount');
    const search = searchParams.get('q');

    setFilters({
      ...EMPTY_FILTERS,
      Category: initialCategory ? [initialCategory] : [],
      onSale: !!discount,
    });

    if (search) {
      setSearchQuery(search);
    } else {
      setSearchQuery('');
    }

    // Simulate loading
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 650);
    return () => clearTimeout(t);
  }, [slug, searchParams]);

  const activeCount = countActiveFilters(filters);

  const getOptionCount = (tabId, value) => {
    switch (tabId) {
      case 'Category':
        return products.filter(p => p.category === value).length;
      case 'Brand':
        return products.filter(p => p.brand === value).length;
      case 'Size':
        return products.filter(p => p.sizes?.includes(value)).length;
      case 'Color': {
        const targetHexes = COLOR_MAP[value] || [];
        return products.filter(p =>
          p.colors?.some(hex => targetHexes.includes(hex.toLowerCase()) || targetHexes.includes(hex.toUpperCase()))
        ).length;
      }
      case 'Rating': {
        const minRating = parseFloat(value);
        return products.filter(p => p.rating >= minRating).length;
      }
      case 'Price': {
        return products.filter(p => p.salePrice >= value.min && p.salePrice <= value.max).length;
      }
      default:
        return 0;
    }
  };

  const filtered = useMemo(() => {
    let result = applyFilters(products, filters);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)
      );
    }
    return applySort(result, sort);
  }, [filters, sort, searchQuery]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated  = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPage(1);
  };

  const handleSortChange = (value) => {
    setSort(value);
    setSortOpen(false);
    setPage(1);
  };

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS);
    setPage(1);
  };

  // Active filter chips
  const activeChips = [
    ...(filters.Category || []).map(v  => ({ key: 'Category', value: v, label: v })),
    ...(filters.Brand    || []).map(v  => ({ key: 'Brand',    value: v, label: v })),
    ...(filters.Size     || []).map(v  => ({ key: 'Size',     value: v, label: `Size: ${v}` })),
    ...(filters.Color    || []).map(v  => ({ key: 'Color',    value: v, label: v })),
    ...(filters.Rating   || []).map(v  => ({ key: 'Rating',   value: v, label: `${v}★` })),
    ...(filters.priceMin !== null ? [{ key: 'price', value: 'price', label: 'Price range' }] : []),
    ...(filters.onSale ? [{ key: 'onSale', value: 'onSale', label: 'On Sale' }] : []),
  ];

  const removeChip = (chip) => {
    if (chip.key === 'price') {
      setFilters(f => ({ ...f, priceMin: null, priceMax: null }));
    } else if (chip.key === 'onSale') {
      setFilters(f => ({ ...f, onSale: false }));
    } else {
      setFilters(f => ({
        ...f,
        [chip.key]: (f[chip.key] || []).filter(v => v !== chip.value),
      }));
    }
    setPage(1);
  };

  const currentSortLabel = SORT_OPTIONS.find(o => o.value === sort)?.label || 'Sort';

  return (
    <div className="min-h-screen bg-dark-50/40 pb-16 lg:pb-0">

      {/* ── Page Header ──────────────────────────────────── */}
      <div className="bg-white border-b border-dark-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              {searchQuery ? (
                <>
                  <div className="inline-flex items-center gap-2 bg-primary-50 border border-primary-200 text-primary-700 px-3 py-1 rounded-full text-xs font-bold tracking-wide mb-3">
                    <Search size={11} strokeWidth={2.5} />
                    SEARCH RESULTS
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-dark-950">
                    Results for &ldquo;<span className="text-primary-600">{searchQuery}</span>&rdquo;
                  </h1>
                </>
              ) : slug ? (
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-dark-950">
                  {slug.charAt(0).toUpperCase() + slug.slice(1)} Collection
                </h1>
              ) : (
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-dark-950">
                  All Products
                </h1>
              )}
              {!loading && (
                <p className="text-dark-400 text-sm mt-1">
                  {filtered.length === 0
                    ? 'No products found'
                    : <>Showing <span className="font-semibold text-dark-700">{filtered.length}</span> result{filtered.length !== 1 ? 's' : ''}{searchQuery && ` for "${searchQuery}"`}</>}
                </p>
              )}
            </div>

            {/* Search within listing */}
            <div className="relative w-full sm:w-72">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" strokeWidth={2} />
              <input
                type="text"
                value={searchQuery}
                onChange={e => { setSearchQuery(e.target.value); setPage(1); }}
                placeholder="Search products..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-dark-200 bg-white text-sm text-dark-900 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent"
              />
              {searchQuery && (
                <button
                  onClick={() => { setSearchQuery(''); setPage(1); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-700"
                >
                  <X size={14} strokeWidth={2} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-7">

          {/* ── Desktop Filter Sidebar ──────────────────── */}
          <aside className="hidden lg:block w-60 flex-shrink-0">
            <div className="bg-white rounded-2xl border border-dark-100 p-5 sticky top-24">
              <ProductFilters
                filters={filters}
                onChange={handleFilterChange}
                onClear={clearFilters}
                activeCount={activeCount}
              />
            </div>
          </aside>

          {/* ── Main Content ────────────────────────────── */}
          <div className="flex-1 min-w-0">

            {/* Toolbar */}
            <div className="flex items-center justify-between gap-3 mb-4">

              {/* Mobile filter button (Hidden since we use sticky bottom bar) */}
              <button
                onClick={() => setMobileFilterOpen(true)}
                className="hidden items-center gap-2 px-4 py-2.5 rounded-xl border border-dark-200 bg-white text-sm font-medium text-dark-700 hover:border-primary-400 hover:text-primary-600 transition-all"
              >
                <SlidersHorizontal size={15} strokeWidth={1.75} />
                Filters
                {activeCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-primary-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {activeCount}
                  </span>
                )}
              </button>

              <div className="flex items-center gap-2 ml-auto">
                {/* View mode */}
                <div className="hidden sm:flex rounded-xl border border-dark-200 overflow-hidden">
                  {[
                    { mode: 'grid', Icon: LayoutGrid },
                    { mode: 'list', Icon: LayoutList },
                  ].map(({ mode, Icon }) => (
                    <button
                      key={mode}
                      onClick={() => setViewMode(mode)}
                      className={`p-2.5 transition-colors ${
                        viewMode === mode
                          ? 'bg-dark-950 text-white'
                          : 'bg-white text-dark-400 hover:text-dark-700'
                      }`}
                    >
                      <Icon size={15} strokeWidth={1.75} />
                    </button>
                  ))}
                </div>

                {/* Sort dropdown (Desktop only) */}
                <div className="hidden lg:block relative">
                  <button
                    onClick={() => setSortOpen(v => !v)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dark-200 bg-white text-sm font-medium text-dark-700 hover:border-primary-400 hover:text-primary-600 transition-all"
                  >
                    <ArrowUpDown size={14} strokeWidth={2} />
                    <span>{currentSortLabel}</span>
                    <ChevronDown size={13} className={`transition-transform ${sortOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {sortOpen && (
                    <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-dark-100 py-1.5 z-40 animate-fade-in">
                      {SORT_OPTIONS.map(opt => (
                        <button
                          key={opt.value}
                          onClick={() => handleSortChange(opt.value)}
                          className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                            sort === opt.value
                              ? 'text-primary-600 font-semibold bg-primary-50'
                              : 'text-dark-700 hover:bg-dark-50'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Active filter chips */}
            {activeChips.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-5">
                {activeChips.map((chip, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-50 border border-primary-200 text-primary-700 text-xs font-semibold"
                  >
                    {chip.label}
                    <button
                      onClick={() => removeChip(chip)}
                      className="hover:text-primary-900 transition-colors"
                    >
                      <X size={11} strokeWidth={2.5} />
                    </button>
                  </span>
                ))}
                <button
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-dark-100 text-dark-600 text-xs font-semibold hover:bg-dark-200 transition-colors"
                >
                  Clear All
                </button>
              </div>
            )}

            {/* Products */}
            {loading ? (
              <ProductSkeletonGrid count={ITEMS_PER_PAGE} />
            ) : filtered.length === 0 ? (
              <EmptyState onClear={() => { clearFilters(); setSearchQuery(''); }} searchQuery={searchQuery} />
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
                {paginated.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {paginated.map(product => (
                  <ProductListCard key={product.id} product={product} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {!loading && totalPages > 1 && (
              <Pagination
                page={page}
                totalPages={totalPages}
                onChange={p => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              />
            )}
          </div>
        </div>
      </div>

      {/* ── Mobile Filter Drawer (Split Pane Layout — Full Screen) ── */}
      {mobileFilterOpen && (
        <>
          <div className="fixed inset-0 w-full h-[100dvh] bg-white z-50 flex flex-col lg:hidden animate-slide-in-left select-none overflow-hidden font-sans">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-dark-100 sticky top-0 bg-white z-10 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <h3 className="font-sans font-bold text-dark-950 text-base">Filters</h3>
                {activeCount > 0 && (
                  <span className="w-5 h-5 flex-shrink-0 rounded-full bg-primary-600 text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                    {activeCount}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3.5">
                {activeCount > 0 && (
                  <button
                    onClick={clearFilters}
                    className="text-xs font-bold text-primary-600 hover:text-primary-700 transition-colors uppercase tracking-wider font-sans"
                  >
                    Clear All
                  </button>
                )}
                <button
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1.5 rounded-xl hover:bg-dark-50 text-dark-500 transition-colors"
                  aria-label="Close filters"
                >
                  <X size={22} />
                </button>
              </div>
            </div>

            {/* Split Pane Body */}
            <div className="flex-1 flex overflow-hidden">
              {/* Left Pane (Categories List) */}
              <div className="w-[35%] bg-dark-50 border-r border-dark-200 flex flex-col overflow-y-auto">
                {[
                  { id: 'Category', label: 'Category', count: filters.Category?.length || 0 },
                  { id: 'Price', label: 'Price', count: (filters.priceMin !== null || filters.priceMax !== null) ? 1 : 0 },
                  { id: 'Brand', label: 'Brand', count: filters.Brand?.length || 0 },
                  { id: 'Size', label: 'Size', count: filters.Size?.length || 0 },
                  { id: 'Color', label: 'Color', count: filters.Color?.length || 0 },
                  { id: 'Rating', label: 'Rating', count: filters.Rating?.length || 0 },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMobileFilterTab(tab.id)}
                    className={`w-full text-left pl-5 pr-2.5 py-4 text-[13px] tracking-wide relative flex items-center justify-between transition-colors ${
                      mobileFilterTab === tab.id
                        ? 'bg-white text-dark-950 font-bold'
                        : 'bg-dark-50 text-dark-500 hover:bg-dark-50/70 font-medium'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.count > 0 && (
                      <span className="w-2 h-2 rounded-full bg-primary-600 flex-shrink-0 ml-1" />
                    )}
                  </button>
                ))}
              </div>

              {/* Right Pane (Active Options) */}
              <div className="w-[65%] bg-white overflow-y-auto p-4 flex flex-col">
                
                {/* On Sale toggle on Category tab */}
                {mobileFilterTab === 'Category' && (
                  <div className="mb-2 pb-2 border-b border-dark-100/50">
                    <label className="flex items-center justify-between cursor-pointer group py-2 select-none">
                      <span className="text-[13px] font-bold text-dark-800 group-hover:text-dark-750 transition-colors">
                        On Sale Only
                      </span>
                      <input
                        type="checkbox"
                        checked={filters.onSale}
                        onChange={() => handleCheckboxToggle('onSale', null)}
                        className="sr-only"
                      />
                      <div
                        className={`w-8 h-4.5 rounded-full transition-colors duration-200 flex items-center px-[2px] ${
                          filters.onSale ? 'bg-primary-600' : 'bg-dark-200'
                        }`}
                      >
                        <div className={`w-3.5 h-3.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                          filters.onSale ? 'translate-x-3.5' : 'translate-x-0'
                        }`} />
                      </div>
                    </label>
                  </div>
                )}

                {/* Content Render based on Active Tab */}
                {mobileFilterTab === 'Category' && FILTERS.Category.map(cat => (
                  <MobileFilterOptionRow
                    key={cat}
                    checked={(filters.Category || []).includes(cat)}
                    onClick={() => handleCheckboxToggle('Category', cat)}
                    label={cat}
                    count={getOptionCount('Category', cat)}
                  />
                ))}

                {mobileFilterTab === 'Price' && PRICE_RANGES.map(range => {
                  const checked = filters.priceMin === range.min && filters.priceMax === range.max;
                  return (
                    <MobileFilterOptionRow
                      key={range.label}
                      checked={checked}
                      onClick={() => handlePriceRangeSelect(range)}
                      label={range.label}
                      count={getOptionCount('Price', range)}
                    />
                  );
                })}

                {mobileFilterTab === 'Brand' && FILTERS.Brand.map(brand => (
                  <MobileFilterOptionRow
                    key={brand}
                    checked={(filters.Brand || []).includes(brand)}
                    onClick={() => handleCheckboxToggle('Brand', brand)}
                    label={brand}
                    count={getOptionCount('Brand', brand)}
                  />
                ))}

                {mobileFilterTab === 'Size' && (
                  <div className="grid grid-cols-3 gap-2 mt-1">
                    {FILTERS.Size.map(size => {
                      const active = (filters.Size || []).includes(size);
                      const count = getOptionCount('Size', size);
                      return (
                        <button
                          key={size}
                          onClick={() => handleCheckboxToggle('Size', size)}
                          className={`h-11 rounded-lg text-xs font-bold border transition-all flex flex-col items-center justify-center ${
                            active
                              ? 'bg-dark-950 border-dark-950 text-white shadow-md shadow-dark-950/10'
                              : 'bg-white border-dark-200 text-dark-700 hover:border-dark-400'
                          }`}
                        >
                          <span>{size}</span>
                          <span className={`text-[9px] font-normal ${active ? 'text-dark-300' : 'text-dark-400'}`}>
                            ({count})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {mobileFilterTab === 'Color' && COLORS.map(({ name, hex }) => {
                  const active = (filters.Color || []).includes(name);
                  return (
                    <MobileColorOptionRow
                      key={name}
                      checked={active}
                      onClick={() => handleCheckboxToggle('Color', name)}
                      name={name}
                      hex={hex}
                      count={getOptionCount('Color', name)}
                    />
                  );
                })}

                {mobileFilterTab === 'Rating' && FILTERS.Rating.map(r => (
                  <MobileFilterOptionRow
                    key={r}
                    checked={(filters.Rating || []).includes(r)}
                    onClick={() => handleCheckboxToggle('Rating', r)}
                    label={r}
                    count={getOptionCount('Rating', r)}
                  />
                ))}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex border-t border-dark-100 flex-shrink-0 bg-white">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-1/2 py-5 bg-white hover:bg-dark-50 text-dark-800 font-extrabold text-xs uppercase tracking-widest border-r border-dark-100 transition-colors flex items-center justify-center font-sans"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-1/2 py-5 bg-dark-950 hover:bg-dark-800 text-white font-extrabold text-xs uppercase tracking-widest transition-colors flex items-center justify-center font-sans"
              >
                Apply ({filtered.length})
              </button>
            </div>
          </div>
        </>
      )}

      {/* ── Mobile Sort Bottom Sheet ──────────────────────── */}
      {mobileSortOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-dark-950/55 backdrop-blur-[1.5px] z-50 lg:hidden animate-fade-in"
            onClick={() => setMobileSortOpen(false)}
          />
          {/* Bottom Sheet */}
          <div className="fixed inset-x-0 bottom-0 bg-white rounded-t-3xl shadow-2xl z-[60] pb-8 pt-4 lg:hidden animate-slide-up select-none">
            {/* Grab Handle */}
            <div className="w-10 h-1 bg-dark-200 rounded-full mx-auto mb-4" />
            
            {/* Header */}
            <h4 className="text-[11px] font-black tracking-widest text-dark-400 uppercase px-6 pb-3 border-b border-dark-100">
              Sort By
            </h4>
            
            {/* Options list */}
            <div className="flex flex-col mt-2">
              {[
                { value: 'popular',        label: 'Popularity',        icon: TrendingUp },
                { value: 'newest',         label: 'Latest',            icon: Clock },
                { value: 'discount',       label: 'Discount',          icon: Percent },
                { value: 'price_desc',     label: 'Price: High to Low', icon: ArrowDownWideNarrow },
                { value: 'price_asc',      label: 'Price: Low to High', icon: ArrowUpNarrowWide },
                { value: 'rating',         label: 'Customer Rating',   icon: Star },
              ].map((opt) => {
                const isSelected = sort === opt.value;
                const IconComp = opt.icon;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setSort(opt.value);
                      setMobileSortOpen(false);
                      setPage(1);
                    }}
                    className={`w-full flex items-center justify-between px-6 py-3.5 text-sm font-semibold transition-colors ${
                      isSelected
                        ? 'text-primary-600 bg-primary-50/10 font-bold'
                        : 'text-dark-700 hover:bg-dark-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <IconComp size={16} className={isSelected ? 'text-primary-600' : 'text-dark-400'} />
                      <span>{opt.label}</span>
                    </div>
                    {isSelected && (
                      <Check size={16} strokeWidth={3} className="text-primary-600 animate-scale-in" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* ── Sticky Bottom Action Bar (Mobile Only) ────────── */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 h-14 bg-white border-t border-dark-100 flex items-center z-40 shadow-[0_-4px_12px_rgba(0,0,0,0.03)] select-none">
        <button
          type="button"
          onClick={() => setMobileSortOpen(true)}
          className="flex-1 h-full flex items-center justify-center gap-2 text-dark-800 font-bold text-xs uppercase tracking-wider hover:bg-dark-50/55 transition-colors border-r border-dark-100"
        >
          <ArrowUpDown size={15} strokeWidth={2.5} className="text-dark-500" />
          Sort
        </button>
        <button
          type="button"
          onClick={() => setMobileFilterOpen(true)}
          className="flex-1 h-full flex items-center justify-center gap-2 text-dark-800 font-bold text-xs uppercase tracking-wider hover:bg-dark-50/55 transition-colors"
        >
          <SlidersHorizontal size={15} strokeWidth={2.5} className="text-dark-500" />
          Filter
          {activeCount > 0 && (
            <span className="ml-1 w-4 h-4 flex-shrink-0 rounded-full bg-primary-600 text-white text-[9px] font-bold flex items-center justify-center shadow-sm">
              {activeCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
};

// ── List Card ─────────────────────────────────────────────
const ProductListCard = ({ product }) => {
  const { addToCart, toggleWishlist, isInWishlist } = useShop();
  const [addedToCart, setAddedToCart] = useState(false);
  const wishlisted = isInWishlist(product.id);

  const handleAddToCart = (e) => {
    e.preventDefault();
    const size = product.sizes?.[0] || 'M';
    const color = product.colors?.[0] || '#FFFFFF';
    const success = addToCart(product, size, color, 1);
    if (success) {
      setAddedToCart(true);
      setTimeout(() => setAddedToCart(false), 2000);
    }
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    toggleWishlist(product);
  };

  return (
    <div className="bg-white rounded-2xl border border-dark-100 flex overflow-hidden hover:shadow-card-hover transition-shadow duration-300">
      <div className="w-36 sm:w-48 flex-shrink-0 bg-dark-50 relative">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover aspect-[3/4]"
          loading="lazy"
        />
        {product.discount > 0 && (
          <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-red-600 text-white shadow-sm">
            -{product.discount}%
          </span>
        )}
        
        {/* Wishlist Button */}
        <button
          onClick={handleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center shadow-md transition-all duration-200 ${
            wishlisted
              ? 'bg-primary-600 text-white scale-110'
              : 'bg-white text-dark-400 hover:text-primary-600 hover:scale-110'
          }`}
        >
          <Heart size={13} fill={wishlisted ? 'currentColor' : 'none'} strokeWidth={2} />
        </button>
      </div>
      <div className="flex-1 p-4 flex flex-col justify-between">
        <div>
          <p className="text-[11px] font-bold text-dark-400 uppercase tracking-widest mb-1">{product.brand}</p>
          <h3 className="text-base font-semibold text-dark-900 mb-2 leading-snug">{product.name}</h3>
          <div className="flex items-center gap-1.5 mb-3">
            {[1, 2, 3, 4, 5].map(s => (
              <div key={s} className={`w-3 h-3 rounded-sm ${s <= Math.floor(product.rating) ? 'bg-amber-400' : 'bg-dark-100'}`} />
            ))}
            <span className="text-xs text-dark-400">({product.reviewCount})</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {product.sizes?.slice(0, 5).map(s => (
              <span key={s} className="px-2 py-0.5 text-[11px] border border-dark-200 rounded text-dark-600 font-medium">{s}</span>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-dark-950">₹{product.salePrice.toLocaleString('en-IN')}</span>
            <span className="text-sm text-dark-400 line-through">₹{product.price.toLocaleString('en-IN')}</span>
          </div>
          <button
            onClick={handleAddToCart}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-white text-xs font-semibold transition-colors ${
              addedToCart
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-primary-600 hover:bg-primary-700'
            }`}
          >
            <ShoppingBag size={13} />
            {addedToCart ? 'Added!' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Empty State ───────────────────────────────────────────
const EmptyState = ({ onClear, searchQuery }) => (
  <div className="flex flex-col items-center justify-center py-20 text-center px-4">
    <div className="w-24 h-24 rounded-3xl bg-dark-50 border border-dark-100 flex items-center justify-center mb-6 shadow-sm">
      {searchQuery ? (
        <Search size={36} className="text-primary-400" strokeWidth={1.25} />
      ) : (
        <Package size={36} className="text-dark-300" strokeWidth={1.25} />
      )}
    </div>
    {searchQuery ? (
      <>
        <h3 className="text-xl font-display font-bold text-dark-800 mb-2">
          No results for &ldquo;<span className="text-primary-600">{searchQuery}</span>&rdquo;
        </h3>
        <p className="text-dark-400 text-sm mb-2 max-w-xs leading-relaxed">
          We couldn't find any products matching your search. Try different keywords or browse our categories.
        </p>
        <div className="flex flex-wrap gap-2 justify-center mt-3 mb-6">
          {['Men', 'Women', 'Footwear', 'Accessories'].map(cat => (
            <button
              key={cat}
              onClick={onClear}
              className="px-4 py-2 rounded-full border border-dark-200 text-sm text-dark-600 hover:border-primary-400 hover:text-primary-600 hover:bg-primary-50 transition-all"
            >
              {cat}
            </button>
          ))}
        </div>
      </>
    ) : (
      <>
        <h3 className="text-xl font-display font-semibold text-dark-700 mb-2">No products found</h3>
        <p className="text-dark-400 text-sm mb-6 max-w-xs">
          Try adjusting your filters or search term to find what you're looking for.
        </p>
      </>
    )}
    <button onClick={onClear} className="btn-primary">
      {searchQuery ? 'Browse All Products' : 'Clear All Filters'}
    </button>
  </div>
);


// ── Pagination ────────────────────────────────────────────
const Pagination = ({ page, totalPages, onChange }) => {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const visible = pages.filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1);

  return (
    <div className="flex items-center justify-center gap-2 mt-10">
      <button
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        className="px-4 py-2 rounded-xl border border-dark-200 text-sm font-medium text-dark-600 hover:border-primary-400 hover:text-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
      >
        Previous
      </button>

      {visible.map((p, i) => {
        const prev = visible[i - 1];
        const showEllipsis = prev && p - prev > 1;
        return (
          <div key={p} className="flex items-center gap-2">
            {showEllipsis && <span className="text-dark-400 text-sm">…</span>}
            <button
              onClick={() => onChange(p)}
              className={`w-9 h-9 rounded-xl text-sm font-semibold transition-all ${
                p === page
                  ? 'bg-primary-600 text-white shadow-md'
                  : 'border border-dark-200 text-dark-600 hover:border-primary-400 hover:text-primary-600'
              }`}
            >
              {p}
            </button>
          </div>
        );
      })}

      <button
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
        className="px-4 py-2 rounded-xl border border-dark-200 text-sm font-medium text-dark-600 hover:border-primary-400 hover:text-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
      >
        Next
      </button>
    </div>
  );
};

export default Products;
