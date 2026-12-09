import React from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/common/ProductCard';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { EmptyState } from '../components/common/EmptyState';

export function WishlistPage() {
  const { wishlistProducts, addToCart, addToast } = useStore();

  const moveAllToCart = () => {
    wishlistProducts.forEach((p) => addToCart(p, 1));
    addToast(`Added ${wishlistProducts.length} saved items to your basket!`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Breadcrumbs items={[{ label: 'Wishlist' }]} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900">
            Saved Wishlist ({wishlistProducts.length})
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Keep track of your favorite organic groceries and add them to any order in one click.
          </p>
        </div>

        {wishlistProducts.length > 0 && (
          <button
            type="button"
            onClick={moveAllToCart}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors self-start sm:self-auto"
          >
            <ShoppingBag className="h-4 w-4" />
            Add All to Basket
          </button>
        )}
      </div>

      {wishlistProducts.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart icon on any fresh produce, dairy, or pantry product to save it here."
          actionLabel="Discover Groceries"
          actionTo="/shop"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {wishlistProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
