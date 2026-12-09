import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBasket,
  Plus,
  Minus,
  Trash2,
  Tag,
  Truck,
  ArrowRight,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductImage } from '../components/common/ProductImage';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { EmptyState } from '../components/common/EmptyState';

export function CartPage() {
  const {
    cartItems,
    cartCount,
    cartSubtotal,
    cartSavings,
    deliveryFee,
    promoCode,
    promoDiscount,
    cartTotal,
    freeDeliveryThreshold,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    applyPromoCode,
    removePromoCode,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');

  const handlePromo = (e) => {
    e.preventDefault();
    if (applyPromoCode(promoInput)) {
      setPromoInput('');
    }
  };

  const remainingForFree = Math.max(0, freeDeliveryThreshold - cartSubtotal);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Shopping Cart' }]} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900">Your Grocery Basket</h1>
          <p className="text-sm text-slate-500 mt-1">
            {cartCount} {cartCount === 1 ? 'item' : 'items'} ready for express cold-chain delivery
          </p>
        </div>
        {cartItems.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-bold text-rose-600 hover:text-rose-700 self-start sm:self-auto"
          >
            Clear Basket
          </button>
        )}
      </div>

      {cartItems.length === 0 ? (
        <EmptyState
          icon={ShoppingBasket}
          title="Your SnapBasket is empty"
          description="Looks like you haven't added any farm-fresh produce or daily essentials yet."
          actionLabel="Explore Fresh Aisles"
          actionTo="/shop"
        />
      ) : (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Items List */}
          <div className="lg:col-span-8 space-y-4">
            {/* Free shipping banner */}
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-sm text-emerald-900">
              <Truck className="h-5 w-5 text-emerald-600 shrink-0" />
              {remainingForFree === 0 ? (
                <span>
                  Awesome! You unlocked <strong>FREE 20-minute express delivery</strong> on this order.
                </span>
              ) : (
                <span>
                  Add <strong>₹{remainingForFree}</strong> more to qualify for{' '}
                  <strong>FREE express delivery</strong>.
                </span>
              )}
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden shadow-xs">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/40 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <Link
                      to={`/product/${item.id}`}
                      className="h-20 w-24 rounded-2xl overflow-hidden bg-slate-100 border border-slate-100 shrink-0"
                    >
                      <ProductImage src={item.image} alt={item.name} className="h-full w-full object-cover" />
                    </Link>
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                        {item.brand}
                      </span>
                      <Link
                        to={`/product/${item.id}`}
                        className="block font-display font-bold text-slate-900 hover:text-emerald-700 text-base"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-slate-500 mt-0.5">{item.unit}</p>
                      <p className="text-xs font-semibold text-slate-700 mt-1">
                        ₹{item.effectivePrice || item.price} each
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-5">
                    <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        className="p-2.5 text-slate-600 hover:text-emerald-700"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="px-3 text-sm font-bold text-slate-900">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        className="p-2.5 text-slate-600 hover:text-emerald-700"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="text-right min-w-[72px]">
                      <p className="font-display font-extrabold text-slate-900 text-lg">
                        ₹{(item.effectivePrice || item.price) * item.quantity}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Summary Card */}
          <div className="lg:col-span-4 space-y-5 sticky top-32">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-5">
              <h2 className="font-display font-bold text-xl text-slate-900">Order Summary</h2>

              {/* Promo Input */}
              <form onSubmit={handlePromo} className="space-y-2">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                  Promo Code
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Try FRESH20 or SNAP100"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-emerald-500 uppercase"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-xs font-bold transition-colors"
                  >
                    Apply
                  </button>
                </div>
                {promoCode && (
                  <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold">
                    <span>
                      {promoCode.code} · {promoCode.label}
                    </span>
                    <button type="button" onClick={removePromoCode} className="text-emerald-700 hover:text-rose-600">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
                {!promoCode && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {['FRESH20', 'SNAP100', 'FREEDEL'].map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => applyPromoCode(code)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[11px] font-mono font-bold text-emerald-800 transition-colors"
                      >
                        {code}
                      </button>
                    ))}
                  </div>
                )}
              </form>

              <div className="space-y-2.5 text-sm pt-2 border-t border-slate-100">
                <div className="flex justify-between text-slate-600">
                  <span>Items Subtotal</span>
                  <span className="font-semibold text-slate-900">₹{cartSubtotal}</span>
                </div>
                {cartSavings > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Catalog Savings</span>
                    <span className="font-semibold">-₹{cartSavings}</span>
                  </div>
                )}
                {promoDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Promo ({promoCode?.code})</span>
                    <span className="font-semibold">-₹{promoDiscount}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Express Delivery</span>
                  <span className="font-semibold text-emerald-700">
                    {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                  </span>
                </div>
                <div className="flex justify-between items-baseline pt-3 border-t border-slate-200">
                  <span className="font-display font-bold text-base text-slate-900">Estimated Total</span>
                  <span className="font-display font-extrabold text-2xl text-emerald-700">
                    ₹{cartTotal}
                  </span>
                </div>
              </div>

              <Link
                to="/checkout"
                className="w-full py-3.5 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>100% Freshness &amp; Instant Refund Guarantee</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
