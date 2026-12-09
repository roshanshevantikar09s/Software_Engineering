import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { ProductImage } from '../components/common/ProductImage';

export function CategoriesPage() {
  const { products, categories } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <div>
        <Breadcrumbs items={[{ label: 'Categories' }]} />
        <div className="bg-gradient-to-br from-emerald-50 via-white to-lime-50 rounded-3xl border border-emerald-100 p-8 sm:p-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-3">
            <Leaf className="h-3.5 w-3.5" />
            <span>{categories.length} CURATED GROCERY DEPARTMENTS</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Explore All Grocery Categories
          </h1>
          <p className="text-slate-600 mt-2 max-w-2xl text-sm sm:text-base">
            From farm-fresh fruits and daily vegetables to Indian spices, dry fruits, bakery treats,
            and frozen essentials—jump directly into any aisle.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat) => {
          const catProducts = products.filter((p) => p.category === cat.id);
          return (
            <div
              key={cat.id}
              className="group bg-white rounded-3xl border border-slate-200/80 hover:border-emerald-300 shadow-xs hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
                <ProductImage
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/95 text-emerald-800 shadow-xs">
                  {cat.badge}
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-xl font-extrabold text-slate-900 group-hover:text-emerald-700 transition-colors">
                      {cat.name}
                    </h2>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                      {catProducts.length} items
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">{cat.tagline}</p>
                  <p className="text-sm text-slate-600 mt-3 leading-relaxed line-clamp-2">
                    {cat.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {(cat.subcategories || []).slice(0, 3).map((sub) => (
                      <span
                        key={sub}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-medium"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {catProducts.slice(0, 3).map((p) => (
                      <div
                        key={p.id}
                        className="h-8 w-8 rounded-full overflow-hidden ring-2 ring-white bg-slate-100"
                      >
                        <ProductImage src={p.image} alt={p.name} className="h-full w-full object-cover" />
                      </div>
                    ))}
                  </div>
                  <Link
                    to={`/shop?category=${cat.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
                  >
                    <span>Browse Aisle</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
