import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { EyewearCategory } from '../types/eyewear';

type PriceRange = 'all' | 'under-4000' | '4000-5200' | 'above-5200';
type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'top-rated';

export function ShopPage() {
  const { products, categories, shopCategoryFilter, navigateTo } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedShape, setSelectedShape] = useState<string>('All');
  const [priceRange, setPriceRange] = useState<PriceRange>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const shapes = [
    'All',
    'Square',
    'Round',
    'Cat-Eye',
    'Browline',
    'Aviator',
    'Geometric',
    'Rimless',
    'Panto',
  ];

  const setCategory = (cat: EyewearCategory | 'All') => {
    navigateTo('shop', { category: cat });
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedShape('All');
    setPriceRange('all');
    setSortBy('featured');
    setCategory('All');
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matched = products.filter((product) => {
      if (
        shopCategoryFilter !== 'All' &&
        product.primaryCategory !== shopCategoryFilter &&
        !product.categories.includes(shopCategoryFilter)
      ) {
        return false;
      }

      if (selectedShape !== 'All' && product.specs?.shape !== selectedShape) {
        return false;
      }

      if (priceRange === 'under-4000' && product.price >= 4000) return false;
      if (priceRange === '4000-5200' && (product.price < 4000 || product.price > 5200)) {
        return false;
      }
      if (priceRange === 'above-5200' && product.price <= 5200) return false;

      if (q) {
        const haystack = [
          product.name,
          product.sku,
          product.tagline,
          product.shortDescription ?? '',
          product.primaryCategory,
          product.specs?.material ?? '',
          product.specs?.shape ?? '',
          ...product.categories,
          ...product.colors.map((c) => c.name),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'top-rated') return b.rating - a.rating || b.reviewCount - a.reviewCount;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [products, shopCategoryFilter, searchQuery, selectedShape, priceRange, sortBy]);

  return (
    <div className="bg-white min-h-[75vh]">
      {/* Header Banner */}
      <section className="bg-[#F4F8FF] border-b border-black/8 py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-semibold text-[#1D4ED8]">
                Infinity Eyewear · Exclusive Spectacle Frames
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#111111] mt-1">
                All Sand Peter Spectacle Frames
              </h1>
              <p className="text-sm text-[#52525B] mt-2 max-w-2xl">
                Browse {products.length} Sand Peter optical spectacle frame styles crafted from
                Italian cellulose acetate and featherweight Japanese beta-titanium.
              </p>
            </div>

            {/* Search Input */}
            <div className="w-full md:w-80">
              <label htmlFor="shop-search" className="sr-only">
                Search Sand Peter spectacle frames
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]"
                  aria-hidden="true"
                />
                <input
                  id="shop-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search frames, titanium, panto, square..."
                  className="w-full rounded-lg border border-black/12 bg-white py-2.5 pl-10 pr-4 text-sm text-[#111111] placeholder:text-[#71717A] focus:border-[#2563EB] focus:outline-none min-h-[44px]"
                />
              </div>
            </div>
          </div>

          {/* Interactive Category Filter Buttons */}
          <div
            className="mt-7 flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter by spectacle frame category"
          >
            <button
              type="button"
              onClick={() => setCategory('All')}
              className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                shopCategoryFilter === 'All'
                  ? 'bg-[#2563EB] text-white'
                  : 'border border-black/10 bg-white text-[#111111] hover:border-[#2563EB] hover:text-[#1D4ED8]'
              }`}
            >
              All Frames
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setCategory(category.name)}
                className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                  shopCategoryFilter === category.name
                    ? 'bg-[#2563EB] text-white'
                    : 'border border-black/10 bg-white text-[#111111] hover:border-[#2563EB] hover:text-[#1D4ED8]'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Secondary Filter Bar & Product Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-black/8 pb-6 mb-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52525B]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
              <span>Filter:</span>
            </span>

            <label htmlFor="shape-filter" className="sr-only">
              Frame shape
            </label>
            <select
              id="shape-filter"
              value={selectedShape}
              onChange={(e) => setSelectedShape(e.target.value)}
              className="rounded-lg border border-black/12 bg-white px-3 py-2 text-xs sm:text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none min-h-[40px]"
            >
              {shapes.map((shape) => (
                <option key={shape} value={shape}>
                  {shape === 'All' ? 'All Frame Shapes' : `${shape} Frames`}
                </option>
              ))}
            </select>

            <label htmlFor="price-filter" className="sr-only">
              Price range
            </label>
            <select
              id="price-filter"
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value as PriceRange)}
              className="rounded-lg border border-black/12 bg-white px-3 py-2 text-xs sm:text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none min-h-[40px]"
            >
              <option value="all">All Prices</option>
              <option value="under-4000">Under ₹4,000</option>
              <option value="4000-5200">₹4,000 – ₹5,200</option>
              <option value="above-5200">Above ₹5,200</option>
            </select>

            {(shopCategoryFilter !== 'All' ||
              selectedShape !== 'All' ||
              priceRange !== 'all' ||
              searchQuery.trim() !== '') && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer px-2 py-1"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>

          <div className="flex items-center justify-between lg:justify-end gap-4">
            <span className="text-xs sm:text-sm text-[#52525B] tabular-nums">
              Showing <strong className="text-[#111111]">{filteredProducts.length}</strong> of{' '}
              {products.length} frames
            </span>

            <label htmlFor="sort-select" className="sr-only">
              Sort spectacle frames
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-lg border border-black/12 bg-white px-3 py-2 text-xs sm:text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none min-h-[40px]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="top-rated">Top Rated</option>
            </select>
          </div>
        </div>

        {/* Results Grid or Empty State */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-black/8 bg-[#F4F8FF] py-16 px-6 text-center space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#111111]">
              No Sand Peter spectacle frames match those filters
            </h2>
            <p className="text-sm text-[#52525B] max-w-md mx-auto">
              Try clearing your search keyword or adjusting the category, shape, or price filter.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset All Filters</span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
