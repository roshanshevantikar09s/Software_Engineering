import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, X, RotateCcw, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getEffectivePrice } from '../services/firestoreService';
import { ProductCard } from '../components/common/ProductCard';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { EmptyState } from '../components/common/EmptyState';
import { Pagination } from '../components/common/Pagination';

export function ShopPage() {
  const { products, categories, isCatalogLoading } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCat = searchParams.get('category') || 'all';
  const initialQuery = searchParams.get('q') || '';

  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [searchText, setSearchText] = useState(initialQuery);
  const [maxPrice, setMaxPrice] = useState(700);
  const [minRating, setMinRating] = useState(0);
  const [onlyDeals, setOnlyDeals] = useState(false);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(9);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const cat = searchParams.get('category') || 'all';
    const q = searchParams.get('q') || '';
    setSelectedCategory(cat);
    setSearchText(q);
    setCurrentPage(1);
  }, [searchParams]);

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    setCurrentPage(1);
    const next = new URLSearchParams(searchParams);
    if (catId === 'all') next.delete('category');
    else next.set('category', catId);
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSelectedCategory('all');
    setSearchText('');
    setMaxPrice(700);
    setMinRating(0);
    setOnlyDeals(false);
    setOnlyInStock(false);
    setSortBy('featured');
    setCurrentPage(1);
    setSearchParams({});
  };

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
        if (
          searchText.trim() &&
          !p.name.toLowerCase().includes(searchText.toLowerCase()) &&
          !p.brand.toLowerCase().includes(searchText.toLowerCase()) &&
          !p.categoryName.toLowerCase().includes(searchText.toLowerCase())
        ) {
          return false;
        }
        if (getEffectivePrice(p) > maxPrice) return false;
        if (p.rating < minRating) return false;
        if (onlyDeals && !(p.price > getEffectivePrice(p))) return false;
        if (onlyInStock && p.stock <= 0) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return getEffectivePrice(a) - getEffectivePrice(b);
        if (sortBy === 'price-desc') return getEffectivePrice(b) - getEffectivePrice(a);
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'discount') {
          const discA = (a.price - getEffectivePrice(a)) / (a.price || 1);
          const discB = (b.price - getEffectivePrice(b)) / (b.price || 1);
          return discB - discA;
        }
        return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
      });
  }, [products, selectedCategory, searchText, maxPrice, minRating, onlyDeals, onlyInStock, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * itemsPerPage,
    safePage * itemsPerPage
  );

  const activeCategoryObj = categories.find((c) => c.id === selectedCategory);

  const FilterSidebarContent = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-bold text-slate-900">Filter Catalog</h3>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {/* 15 Categories */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Categories ({categories.length})
        </p>
        <div className="space-y-1 max-h-80 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-colors ${
              selectedCategory === 'all'
                ? 'bg-emerald-600 text-white font-semibold'
                : 'text-slate-700 hover:bg-emerald-50'
            }`}
          >
            <span>All Groceries</span>
            <span className="text-xs opacity-80">{products.length}</span>
          </button>
          {categories.map((cat) => {
            const count = products.filter((p) => p.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-emerald-600 text-white font-semibold'
                    : 'text-slate-700 hover:bg-emerald-50'
                }`}
              >
                <span className="truncate">{cat.name}</span>
                <span className="text-xs opacity-80">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Max Price in INR */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Max Price</p>
          <span className="text-sm font-bold text-emerald-700">Up to ₹{maxPrice}</span>
        </div>
        <input
          type="range"
          min={50}
          max={700}
          step={25}
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(Number(e.target.value));
            setCurrentPage(1);
          }}
          className="w-full accent-emerald-600 cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-slate-400 mt-1">
          <span>₹50</span>
          <span>₹350</span>
          <span>₹700+</span>
        </div>
      </div>

      {/* Rating Filter */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
          Customer Rating
        </p>
        <div className="space-y-1.5">
          {[0, 4.5, 4.7, 4.8].map((ratingVal) => (
            <button
              key={ratingVal}
              type="button"
              onClick={() => {
                setMinRating(ratingVal);
                setCurrentPage(1);
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                minRating === ratingVal
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {ratingVal === 0 ? 'All Ratings' : `${ratingVal}★ & above`}
            </button>
          ))}
        </div>
      </div>

      {/* Deals & Stock Toggles */}
      <div className="space-y-2">
        <label className="flex items-center justify-between p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/70 cursor-pointer">
          <span className="text-xs font-bold text-emerald-900">Discounted Deals Only</span>
          <input
            type="checkbox"
            checked={onlyDeals}
            onChange={(e) => {
              setOnlyDeals(e.target.checked);
              setCurrentPage(1);
            }}
            className="h-4 w-4 accent-emerald-600 rounded"
          />
        </label>
        <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
          <span className="text-xs font-bold text-slate-700">In Stock Only</span>
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(e) => {
              setOnlyInStock(e.target.checked);
              setCurrentPage(1);
            }}
            className="h-4 w-4 accent-emerald-600 rounded"
          />
        </label>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs
        items={[
          { label: 'Shop', to: '/shop' },
          ...(activeCategoryObj ? [{ label: activeCategoryObj.name }] : []),
        ]}
      />

      {/* Page Header */}
      <div className="bg-gradient-to-r from-emerald-50 via-white to-lime-50 rounded-3xl border border-emerald-100 p-6 sm:p-8 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            {activeCategoryObj ? activeCategoryObj.name : 'SnapBasket Fresh Shop'}
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            {activeCategoryObj
              ? activeCategoryObj.description
              : 'Browse authentic Indian groceries across 15 curated categories—delivered fresh to your doorstep.'}
          </p>
        </div>
        <div className="shrink-0 bg-white px-4 py-2.5 rounded-2xl border border-emerald-200 text-center">
          <span className="block font-display text-xl font-extrabold text-emerald-700">
            {filteredProducts.length}
          </span>
          <span className="text-[11px] font-semibold text-slate-500">Items Available</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-32 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs">
            <FilterSidebarContent />
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-6">
          {/* Toolbar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search products, brands (Amul, Haldiram's, Tata)..."
                className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-400 outline-none text-sm"
              />
              {searchText && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchText('');
                    setCurrentPage(1);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-700"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
              </button>

              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                aria-label="Items per page"
                className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-500"
              >
                <option value={9}>9 / page</option>
                <option value={12}>12 / page</option>
                <option value={18}>18 / page</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Sort products"
                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-700 outline-none focus:border-emerald-500"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="discount">Biggest Discount</option>
              </select>
            </div>
          </div>

          {/* Product Grid */}
          {isCatalogLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-80 rounded-2xl bg-white border border-slate-200 animate-pulse p-4 space-y-3"
                >
                  <div className="h-40 rounded-xl bg-slate-100" />
                  <div className="h-4 w-2/3 rounded bg-slate-100" />
                  <div className="h-4 w-1/2 rounded bg-slate-100" />
                </div>
              ))}
            </div>
          ) : paginatedProducts.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="No groceries match those filters"
              description="Try adjusting your price range, rating filter, or clearing your search query."
              actionLabel="Reset All Filters"
              onAction={resetFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              <Pagination
                currentPage={safePage}
                totalPages={totalPages}
                totalItems={filteredProducts.length}
                itemsPerPage={itemsPerPage}
                onPageChange={(page) => {
                  setCurrentPage(page);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )}
        </div>
      </div>

      {/* Mobile Filters Modal */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative bg-white w-80 max-w-full h-full p-6 overflow-y-auto z-10 shadow-2xl">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <FilterSidebarContent />
          </div>
        </div>
      )}
    </div>
  );
}
