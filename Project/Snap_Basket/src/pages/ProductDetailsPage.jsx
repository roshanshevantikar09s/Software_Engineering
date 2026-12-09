import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Star,
  Heart,
  ShoppingBag,
  Clock,
  ShieldCheck,
  MapPin,
  Plus,
  Minus,
  CheckCircle2,
  Leaf,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getEffectivePrice } from '../services/firestoreService';
import { ProductImage } from '../components/common/ProductImage';
import { ProductCard } from '../components/common/ProductCard';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

export function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, isCatalogLoading, addToCart, toggleWishlist, isInWishlist, updateProduct, addToast } = useStore();

  const product = products.find((p) => p.id === id) || products[0];
  const [selectedImage, setSelectedImage] = useState(null);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState('overview');
  const [reviewName, setReviewName] = useState('');
  const [reviewText, setReviewText] = useState('');

  if (isCatalogLoading || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-sm text-slate-500">
        Loading fresh product details...
      </div>
    );
  }

  const displayedReviews = product.reviews || [];

  const wishlisted = isInWishlist(product.id);
  const related = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const sellingPrice = getEffectivePrice(product);
  const mrpPrice = Number(product.price || sellingPrice);
  const hasDiscount = mrpPrice > sellingPrice;
  const discount = hasDiscount ? Math.round(((mrpPrice - sellingPrice) / mrpPrice) * 100) : 0;

  const gallery = product.gallery?.length ? product.gallery : [product.image];

  const handleBuyNow = () => {
    addToCart(product, qty);
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    const newReview = {
      id: Date.now(),
      author: reviewName.trim() || 'Verified Shopper',
      rating: 5,
      date: 'Just now',
      comment: reviewText.trim(),
    };
    const nextReviews = [newReview, ...(product.reviews || [])];
    await updateProduct(product.id, {
      reviews: nextReviews,
      reviewCount: Number(product.reviewCount || 0) + 1,
    });
    setReviewName('');
    setReviewText('');
    addToast('Thank you! Your review has been published.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-14">
      <Breadcrumbs
        items={[
          { label: 'Shop', to: '/shop' },
          { label: product.categoryName, to: `/shop?category=${product.category}` },
          { label: product.name },
        ]}
      />

      {/* Main Product Grid */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 shadow-xs grid lg:grid-cols-12 gap-10">
        {/* Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
            <ProductImage
              src={selectedImage || product.image}
              alt={product.name}
              className="h-full w-full object-cover hover:scale-105 transition-transform duration-500"
            />
            {discount > 0 && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold shadow">
                SAVE {discount}%
              </span>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="flex gap-3">
              {gallery.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`h-20 w-24 rounded-xl overflow-hidden border-2 transition-all ${
                    selectedImage === img ? 'border-emerald-600 ring-2 ring-emerald-100' : 'border-slate-200'
                  }`}
                >
                  <ProductImage src={img} alt={`${product.name} ${i + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Purchase Actions */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/shop?category=${product.category}`}
                className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold"
              >
                {product.categoryName}
              </Link>
              {product.badge && (
                <span className="px-3 py-1 rounded-full bg-lime-100 text-lime-800 text-xs font-bold">
                  {product.badge}
                </span>
              )}
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                <Clock className="h-3.5 w-3.5 text-emerald-600" />
                {product.deliveryTime || '20 mins'} delivery
              </span>
            </div>

            <div>
              <p className="text-sm font-semibold text-emerald-700">{product.brand}</p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                {product.name}
              </h1>
              <p className="text-sm text-slate-500 mt-1">Pack Size: {product.unit}</p>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`h-4 w-4 ${
                      idx < Math.round(product.rating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-200'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-bold text-slate-800">{product.rating}</span>
              <span className="text-sm text-slate-500">({product.reviewCount} verified reviews)</span>
            </div>

            {/* Price */}
            <div className="p-4 rounded-2xl bg-[#F8FAF7] border border-emerald-100 flex items-baseline justify-between">
              <div className="flex items-baseline gap-3">
                <span className="font-display text-3xl font-extrabold text-slate-900">
                  ₹{sellingPrice}
                </span>
                {hasDiscount && (
                  <span className="text-base text-slate-400 line-through">
                    ₹{mrpPrice}
                  </span>
                )}
              </div>
              <span className="text-xs font-bold text-emerald-700">
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </span>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>

            {/* Quick Origin / Shelf Life */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-emerald-600 shrink-0" />
                <div>
                  <span className="text-slate-400 block">Sourced From</span>
                  <span className="font-bold text-slate-800">{product.origin || 'Local Partner Farm'}</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2.5">
                <Leaf className="h-4 w-4 text-emerald-600 shrink-0" />
                <div>
                  <span className="text-slate-400 block">Freshness Window</span>
                  <span className="font-bold text-slate-800">{product.shelfLife || '5–7 days'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quantity & CTA Buttons */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-2xl border border-slate-200 bg-slate-50 p-1">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2.5 rounded-xl hover:bg-white text-slate-700 transition-colors"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="px-4 font-display font-bold text-slate-900">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stock || 20, q + 1))}
                  className="p-2.5 rounded-xl hover:bg-white text-slate-700 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => addToCart(product, qty)}
                className="flex-1 min-w-[170px] inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-lg shadow-emerald-600/20 transition-all active:scale-98"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Add to Cart · ₹{sellingPrice * qty}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`p-3.5 rounded-2xl border transition-colors ${
                  wishlisted
                    ? 'bg-rose-50 border-rose-200 text-rose-500'
                    : 'bg-white border-slate-200 text-slate-500 hover:text-rose-500'
                }`}
                aria-label="Toggle wishlist"
              >
                <Heart className={`h-5 w-5 ${wishlisted ? 'fill-rose-500' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleBuyNow}
              className="w-full py-3 rounded-2xl bg-emerald-950 hover:bg-slate-900 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Zap className="h-4 w-4 text-emerald-400" />
              <span>Express Checkout Now</span>
            </button>
          </div>
        </div>
      </div>

      {/* Product Details Tabs */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
        <div className="flex gap-2 border-b border-slate-200 pb-4 mb-6 overflow-x-auto">
          {[
            { id: 'overview', label: 'Highlights & Storage' },
            { id: 'nutrition', label: 'Nutrition Facts' },
            { id: 'reviews', label: `Customer Reviews (${displayedReviews.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-3">Why You&apos;ll Love It</h3>
              <ul className="space-y-2.5">
                {(product.highlights || []).map((h, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-5 rounded-2xl bg-[#F8FAF7] border border-emerald-100 space-y-2">
              <div className="flex items-center gap-2 text-emerald-800 font-display font-bold">
                <ShieldCheck className="h-5 w-5" />
                <span>Storage &amp; Freshness Tip</span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                {product.storageTip || 'Store in a cool, dry place or refrigerate upon delivery.'}
              </p>
            </div>
          </div>
        )}

        {activeTab === 'nutrition' && (
          <div className="max-w-md">
            <h3 className="font-display font-bold text-lg text-slate-900 mb-4">
              Nutritional Profile (Per Serving)
            </h3>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
              {Object.entries(product.nutrition || {}).map(([key, val]) => (
                <div key={key} className="flex items-center justify-between px-4 py-3 text-sm bg-white">
                  <span className="capitalize font-medium text-slate-600">{key}</span>
                  <span className="font-bold text-slate-900">{val}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-4">
              {displayedReviews.length === 0 ? (
                <p className="text-sm text-slate-500">No written reviews yet. Be the first to review!</p>
              ) : (
                displayedReviews.map((r) => (
                  <div key={r.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-sm text-slate-900">{r.author}</span>
                      <span className="text-xs text-slate-400">{r.date}</span>
                    </div>
                    <div className="flex items-center gap-0.5 text-amber-400 mb-2">
                      {Array.from({ length: r.rating }).map((_, idx) => (
                        <Star key={idx} className="h-3.5 w-3.5 fill-amber-400" />
                      ))}
                    </div>
                    <p className="text-sm text-slate-700">{r.comment}</p>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleReviewSubmit}
              className="lg:col-span-5 p-5 rounded-2xl bg-[#F8FAF7] border border-emerald-100 space-y-3 h-fit"
            >
              <h4 className="font-display font-bold text-slate-900">Write a Review</h4>
              <input
                type="text"
                value={reviewName}
                onChange={(e) => setReviewName(e.target.value)}
                placeholder="Your name"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-emerald-500"
              />
              <textarea
                rows={3}
                required
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="How fresh was your order?"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-colors"
              >
                Submit Review
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section>
          <h2 className="font-display text-2xl font-extrabold text-slate-900 mb-6">
            More from {product.categoryName}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
