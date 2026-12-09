import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Leaf,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Flame,
  CheckCircle2,
  Copy,
  Mail,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { TESTIMONIALS } from '../data/mockData';
import { ProductCard } from '../components/common/ProductCard';
import { ProductImage } from '../components/common/ProductImage';

export function HomePage() {
  const { products, categories, addToast } = useStore();
  const [activeBestTab, setActiveBestTab] = useState('all');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(4 * 3600 + 28 * 60 + 45);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 4 * 3600));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 4);

  const specialOffers = products
    .filter((p) => p.isDealOfDay || (p.originalPrice && p.originalPrice > p.price))
    .slice(0, 4);

  const bestSellingProducts =
    activeBestTab === 'all'
      ? [...products].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 4)
      : products.filter((p) => p.category === activeBestTab).slice(0, 4);

  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);

  const copyPromo = (code) => {
    navigator.clipboard?.writeText(code);
    addToast(`Promo code "${code}" copied! Apply at checkout.`);
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    addToast(`Subscribed ${newsletterEmail} to SnapBasket Fresh Deals!`);
    setNewsletterEmail('');
  };

  return (
    <div className="space-y-16 pb-8">
      {/* 1. Hero Banner with Grocery Shopping Images */}
      <section className="relative overflow-hidden bg-gradient-to-br from-white via-[#F3FAF5] to-emerald-50 border-b border-emerald-100">
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-emerald-200/35 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-lime-200/30 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid lg:grid-cols-12 gap-10 items-center relative">
          <div className="lg:col-span-6 space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/90 border border-emerald-200 text-emerald-800 text-xs font-bold tracking-wide">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              <span>MORNING HARVEST LIVE · 20-MINUTE DELIVERY</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-slate-900 leading-[1.1] tracking-tight">
              Freshness Delivered{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-green-700">
                to Your Doorstep
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Shop fresh groceries, snacks and beverages at the best prices.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-lg shadow-emerald-600/25 transition-all hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>Shop Now</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/categories"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white hover:bg-emerald-50 text-slate-800 border border-slate-200 hover:border-emerald-300 font-bold text-sm transition-all"
              >
                <span>Explore Categories</span>
              </Link>
            </div>

            {/* Trust Stats */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-emerald-100 max-w-md">
              <div>
                <p className="font-display text-2xl font-extrabold text-slate-900">15–20m</p>
                <p className="text-xs text-slate-500 font-medium">Avg. Delivery</p>
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold text-slate-900">100%</p>
                <p className="text-xs text-slate-500 font-medium">Fresh Guarantee</p>
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold text-slate-900">4.9★</p>
                <p className="text-xs text-slate-500 font-medium">18k+ Reviews</p>
              </div>
            </div>
          </div>

          {/* Right Grocery Shopping Image Collage */}
          <div className="lg:col-span-6 relative">
            <div className="grid grid-cols-12 gap-3.5">
              <div className="col-span-8 relative rounded-3xl overflow-hidden shadow-2xl shadow-emerald-950/10 border-4 border-white aspect-[4/3]">
                <ProductImage
                  src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=85"
                  alt="Fresh organic produce and grocery shopping basket"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/45 via-transparent to-transparent" />
                <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                  <div className="bg-white/95 backdrop-blur-md rounded-2xl px-3.5 py-2.5 shadow-lg flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <Truck className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">Free Express Delivery</p>
                      <p className="text-[11px] text-slate-500">Orders over ₹499</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-span-4 flex flex-col gap-3.5">
                <div className="flex-1 rounded-2xl overflow-hidden shadow-lg border-2 border-white bg-white">
                  <ProductImage
                    src="https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80"
                    alt="Artisan bakery sourdough and pastries"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex-1 rounded-2xl overflow-hidden shadow-lg border-2 border-white bg-white relative">
                  <ProductImage
                    src="https://images.unsplash.com/photo-1610970881699-44a5587cabec?auto=format&fit=crop&w=600&q=80"
                    alt="Fresh cold-pressed beverages and juices"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => copyPromo('FRESH20')}
                    className="absolute bottom-2 left-2 right-2 bg-emerald-900/90 hover:bg-emerald-800 text-white rounded-xl px-2.5 py-1.5 text-left transition-colors flex items-center justify-between"
                  >
                    <span className="text-[10px] font-mono font-bold">FRESH20 · 20% OFF</span>
                    <Copy className="h-3 w-3 text-emerald-300 shrink-0" />
                  </button>
                </div>
              </div>
            </div>

            {/* Floating Organic Badge */}
            <div className="hidden md:flex animate-float absolute -top-4 -left-4 bg-white rounded-2xl p-3.5 shadow-xl border border-emerald-100 items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-lime-100 text-lime-700 flex items-center justify-center">
                <Leaf className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Direct Farm Partner</p>
                <p className="text-[11px] text-slate-500">Harvested within 24 hrs</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Categories Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Browse Aisles
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Shop by Categories
            </h2>
          </div>
          <Link
            to="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:text-emerald-800"
          >
            <span>All {categories.length} Categories</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat) => {
            const count = products.filter((p) => p.category === cat.id).length;
            return (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.id}`}
                className="group relative rounded-2xl bg-white border border-slate-200/80 hover:border-emerald-300 p-3.5 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col"
              >
                <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 mb-3">
                  <ProductImage
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/95 text-emerald-800 shadow-xs">
                    {cat.badge}
                  </span>
                </div>
                <h3 className="font-display font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{cat.tagline}</p>
                <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                  {count} products{' '}
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Products Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Handpicked Quality
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Featured Products
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:text-emerald-800"
          >
            <span>Shop All Featured</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. Today's Special Offers Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-green-900 p-6 sm:p-10 text-white shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/30 text-amber-300 text-xs font-bold">
                <Flame className="h-3.5 w-3.5" />
                <span>LIMITED-TIME FLASH DEALS</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                Today&apos;s Special Offers
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs uppercase tracking-wider text-emerald-200 font-semibold">
                Ends in
              </span>
              <div className="flex items-center gap-1.5 font-mono text-base font-extrabold">
                <span className="px-2.5 py-1.5 rounded-xl bg-white/15 backdrop-blur-xs">{hours}h</span>
                <span>:</span>
                <span className="px-2.5 py-1.5 rounded-xl bg-white/15 backdrop-blur-xs">{mins}m</span>
                <span>:</span>
                <span className="px-2.5 py-1.5 rounded-xl bg-white/15 backdrop-blur-xs">{secs}s</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {specialOffers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. Best Selling Products Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Top Rated By Shoppers
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Best Selling Products
            </h2>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[
              { id: 'all', label: 'All Top Sellers' },
              { id: 'fruits', label: 'Fruits' },
              { id: 'vegetables', label: 'Vegetables' },
              { id: 'dairy-products', label: 'Dairy Products' },
              { id: 'snacks', label: 'Snacks' },
              { id: 'rice-and-grains', label: 'Rice & Grains' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveBestTab(tab.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  activeBestTab === tab.id
                    ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-emerald-300 hover:text-emerald-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {bestSellingProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. New Arrivals Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Just Stocked This Week
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              New Arrivals
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:text-emerald-800"
          >
            <span>Browse All {products.length} Products</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Why SnapBasket Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-slate-200/80 p-8 sm:p-10 shadow-xs grid md:grid-cols-3 gap-6">
          {[
            {
              icon: Leaf,
              title: 'Picked Fresh at Dawn',
              desc: 'Partner farms harvest crisp greens, fruits, and dairy daily with zero middleman warehousing.',
            },
            {
              icon: ShieldCheck,
              title: 'Quality Checked & Chilled',
              desc: 'Our specialists hand-inspect every item and pack refrigerated goods in insulated eco-pouches.',
            },
            {
              icon: Clock,
              title: 'Delivered in 20 Minutes',
              desc: 'Neighborhood micro-hubs dispatch electric couriers right to your doorstep on your schedule.',
            },
          ].map((item) => (
            <div key={item.title} className="p-5 rounded-2xl bg-[#F8FAF7] border border-emerald-100 flex items-start gap-4">
              <div className="h-11 w-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm shrink-0">
                <item.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-base text-slate-900">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Customer Reviews Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Community Love
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            Customer Reviews
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            Trusted by 50,000+ households for crisp produce, chilled dairy, and 20-minute delivery.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 text-amber-400 mb-3">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-slate-700 leading-relaxed italic">&ldquo;{t.quote}&rdquo;</p>
              </div>
              <div className="flex items-center gap-3 mt-6 pt-4 border-t border-slate-100">
                <div className="h-10 w-10 rounded-full bg-emerald-100 text-emerald-800 font-bold text-sm flex items-center justify-center">
                  {t.avatar}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 flex items-center gap-1">
                    {t.name}
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  </p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Newsletter Subscription Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-emerald-50 via-white to-lime-50 border border-emerald-200 p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-xs">
          <div className="max-w-xl space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
              <Mail className="h-3.5 w-3.5" />
              NEWSLETTER SUBSCRIPTION
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              Get Fresh Deals &amp; Weekly Harvest Alerts
            </h2>
            <p className="text-sm text-slate-600">
              Subscribe to receive exclusive promo codes, seasonal produce drops, and 20% off your
              next fresh basket.
            </p>
          </div>

          <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto lg:min-w-[420px]">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 px-4 py-3.5 rounded-2xl bg-white border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none text-sm"
            />
            <button
              type="submit"
              className="px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all shrink-0"
            >
              <span>Subscribe</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
