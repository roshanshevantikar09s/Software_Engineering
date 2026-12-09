import React, { useState, useMemo } from 'react';
import { LayoutGrid, List, Search, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { getEffectivePrice } from '../services/firestoreService';
import { ProductCard } from '../components/common/ProductCard';
import { ProductImage } from '../components/common/ProductImage';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { Pagination } from '../components/common/Pagination';

export function AllProductsPage() {
  const { products, categories, addToCart, isCatalogLoading } = useStore();
  const [query, setQuery] = useState('');
  const [categoryPill, setCategoryPill] = useState('all');
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState('featured');
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  const filtered = useMemo(() => {
    return products
      .filter((p) => {
        if (categoryPill !== 'all' && p.category !== categoryPill) return false;
        if (p.rating < minRating) return false;
        if (
          query.trim() &&
          !p.name.toLowerCase().includes(query.toLowerCase()) &&
          !p.brand.toLowerCase().includes(query.toLowerCase()) &&
          !p.categoryName.toLowerCase().includes(query.toLowerCase())
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return getEffectivePrice(a) - getEffectivePrice(b);
        if (sortBy === 'price-desc') return getEffectivePrice(b) - getEffectivePrice(a);
        if (sortBy === 'rating') return b.rating - a.rating;
        return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
      });
  }, [products, categoryPill, minRating, query, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = filtered.slice((safePage - 1) * itemsPerPage, safePage * itemsPerPage);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <Breadcrumbs items={[{ label: 'All Products' }]} />
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <Sparkles className="h-3.5 w-3.5" />
              Database-Backed Grocery Catalog
            </span>
            <h1 className="font-display text-3xl font-extrabold text-slate-900 mt-1">
              All Products ({filtered.length})
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search products or brands..."
                className="pl-9 pr-4 py-2 rounded-xl bg-white border border-slate-200 focus:border-emerald-500 outline-none text-sm w-56 sm:w-60"
              />
            </div>

            <select
              value={minRating}
              onChange={(e) => {
                setMinRating(Number(e.target.value));
                setCurrentPage(1);
              }}
              aria-label="Filter by rating"
              className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-500"
            >
              <option value={0}>All Ratings</option>
              <option value={4.5}>4.5★ &amp; up</option>
              <option value={4.8}>4.8★ &amp; up</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Sort products"
              className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-500"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>

            <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'grid' ? 'bg-emerald-600 text-white' : 'text-slate-500 hover:text-slate-800'
                }`}
                aria-label="Grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'list' ? 'bg-emerald-600 text-white' : 'text-slate-500 hover:text-slate-800'
                }`}
                aria-label="List view"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 15 Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => {
            setCategoryPill('all');
            setCurrentPage(1);
          }}
          className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
            categoryPill === 'all'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:border-emerald-300'
          }`}
        >
          All ({products.length})
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              setCategoryPill(c.id);
              setCurrentPage(1);
            }}
            className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              categoryPill === c.id
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-emerald-300'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Results */}
      {isCatalogLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-80 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {paginated.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {paginated.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-emerald-300 transition-colors"
            >
              <div className="flex items-center gap-4">
                <Link
                  to={`/product/${product.id}`}
                  className="h-20 w-24 rounded-xl overflow-hidden bg-slate-100 shrink-0"
                >
                  <ProductImage src={product.image} alt={product.name} className="h-full w-full object-cover" />
                </Link>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                    {product.categoryName} · {product.brand}
                  </span>
                  <Link
                    to={`/product/${product.id}`}
                    className="block font-display font-bold text-slate-900 hover:text-emerald-700 text-base"
                  >
                    {product.name}
                  </Link>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {product.unit} · ★ {product.rating} ({product.reviewCount}) · Stock: {product.stock}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="text-right">
                  <span className="font-display text-xl font-extrabold text-slate-900">
                    ₹{getEffectivePrice(product)}
                  </span>
                  {product.price > getEffectivePrice(product) && (
                    <span className="block text-xs text-slate-400 line-through">
                      ₹{product.price}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to={`/product/${product.id}`}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700"
                  >
                    View Details
                  </Link>
                  <button
                    type="button"
                    onClick={() => addToCart(product, 1)}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={filtered.length}
        itemsPerPage={itemsPerPage}
        onPageChange={(page) => {
          setCurrentPage(page);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
