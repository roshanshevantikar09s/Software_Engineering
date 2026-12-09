import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Plus, Minus, Star, Clock, ShoppingBag, Eye } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { getEffectivePrice } from '../../services/firestoreService';
import { ProductImage } from './ProductImage';

export function ProductCard({ product }) {
  const { cartItems, addToCart, updateCartQuantity, toggleWishlist, isInWishlist } = useStore();
  const cartEntry = cartItems.find((item) => item.id === product.id);
  const quantity = cartEntry?.quantity || 0;
  const wishlisted = isInWishlist(product.id);

  const sellingPrice = getEffectivePrice(product);
  const mrpPrice = Number(product.price || sellingPrice);
  const hasDiscount = mrpPrice > sellingPrice;
  const discount = hasDiscount ? Math.round(((mrpPrice - sellingPrice) / mrpPrice) * 100) : 0;

  return (
    <div className="group relative flex flex-col bg-white rounded-2xl border border-slate-200/80 hover:border-emerald-300/90 shadow-xs hover:shadow-xl hover:shadow-emerald-950/5 transition-all duration-300 overflow-hidden">
      {/* Top Left Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
        {discount > 0 && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-600 text-white shadow-xs">
            {discount}% OFF
          </span>
        )}
        {product.badge && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/95 text-emerald-800 border border-emerald-200/80 backdrop-blur-xs shadow-xs">
            {product.badge}
          </span>
        )}
      </div>

      {/* Add to Wishlist Button */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          toggleWishlist(product.id);
        }}
        title={wishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
        aria-label={wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
        className={`absolute top-3 right-3 z-10 h-9 w-9 rounded-full flex items-center justify-center transition-all duration-200 backdrop-blur-xs shadow-xs ${
          wishlisted
            ? 'bg-rose-50 text-rose-500 border border-rose-200 scale-105'
            : 'bg-white/90 text-slate-400 hover:text-rose-500 hover:bg-white border border-slate-200/70'
        }`}
      >
        <Heart className={`h-4 w-4 transition-transform ${wishlisted ? 'fill-rose-500 animate-pop' : ''}`} />
      </button>

      {/* Product Image */}
      <Link
        to={`/product/${product.id}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-50"
      >
        <ProductImage
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-full bg-white/90 backdrop-blur-xs px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-xs">
          <Clock className="h-3 w-3 text-emerald-600" />
          <span>{product.deliveryTime || '15–20 mins'}</span>
        </div>
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        {/* Brand & Rating */}
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1">
          <span className="font-semibold text-emerald-700 truncate">{product.brand}</span>
          <div className="inline-flex items-center gap-1 shrink-0 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200/60">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            <span className="font-bold text-slate-800">{product.rating}</span>
            <span className="text-slate-400">({product.reviewCount})</span>
          </div>
        </div>

        {/* Product Name */}
        <Link
          to={`/product/${product.id}`}
          className="font-display font-bold text-slate-900 text-[15px] leading-snug line-clamp-2 hover:text-emerald-700 transition-colors"
        >
          {product.name}
        </Link>

        <div className="flex items-center justify-between gap-2 mt-1.5 mb-3">
          <span className="text-xs text-slate-500">{product.unit}</span>
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
              product.stock === 0
                ? 'bg-rose-50 text-rose-600'
                : product.stock <= 20
                ? 'bg-amber-50 text-amber-700'
                : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            {product.stock === 0
              ? 'Out of Stock'
              : product.stock <= 20
              ? `Low Stock (${product.stock})`
              : `In Stock (${product.stock})`}
          </span>
        </div>

        {/* Price + Discount Price */}
        <div className="mt-auto pt-3 border-t border-slate-100 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-xl font-extrabold text-slate-900">
                ₹{sellingPrice}
              </span>
              {hasDiscount && (
                <span className="text-xs text-slate-400 line-through">
                  ₹{mrpPrice}
                </span>
              )}
            </div>
            {hasDiscount && (
              <span className="text-[11px] font-bold text-emerald-700">
                Save ₹{mrpPrice - sellingPrice}
              </span>
            )}
          </div>

          {/* Action Buttons: Add to Cart + View Details */}
          <div className="grid grid-cols-12 gap-2">
            <div className="col-span-7">
              {quantity > 0 ? (
                <div className="w-full inline-flex items-center justify-between rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/20 px-1 py-1">
                  <button
                    type="button"
                    onClick={() => updateCartQuantity(product.id, quantity - 1)}
                    className="p-1.5 hover:bg-emerald-700 rounded-lg transition-colors"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-xs font-bold">{quantity} in Cart</span>
                  <button
                    type="button"
                    onClick={() => updateCartQuantity(product.id, quantity + 1)}
                    className="p-1.5 hover:bg-emerald-700 rounded-lg transition-colors"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={product.stock === 0}
                  onClick={() => addToCart(product, 1)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs shadow-emerald-600/15 transition-all active:scale-95 disabled:opacity-50"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>Add to Cart</span>
                </button>
              )}
            </div>

            <Link
              to={`/product/${product.id}`}
              className="col-span-5 inline-flex items-center justify-center gap-1 px-2.5 py-2.5 rounded-xl border border-slate-200 hover:border-emerald-300 bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 text-xs font-bold transition-colors"
            >
              <Eye className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">View Details</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
