import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Truck, Recycle, HeartHandshake, ArrowRight, Award } from 'lucide-react';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { ProductImage } from '../components/common/ProductImage';

export function AboutUsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-14">
      <div>
        <Breadcrumbs items={[{ label: 'About Us' }]} />

        {/* Hero Story */}
        <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs grid lg:grid-cols-12">
          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center space-y-5">
            <span className="inline-flex items-center gap-1.5 w-fit px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
              <Leaf className="h-3.5 w-3.5" />
              OUR MISSION
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
              Reconnecting Neighborhood Kitchens With Real Farms
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Founded in San Francisco, SnapBasket was built on a simple frustration: grocery store
              produce often spends over a week in trucks and warehouses before reaching your kitchen.
              By partnering directly with 140+ local growers and operating cold-chain micro-hubs, we
              deliver peak-harvest food in 20 minutes.
            </p>
            <div>
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-colors"
              >
                <span>Shop Today&apos;s Harvest</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6 min-h-[280px] bg-slate-100">
            <ProductImage
              src="https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=1200&q=80"
              alt="Fresh local organic farm market produce"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Impact Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { value: '140+', label: 'Partner Organic Farms' },
          { value: '18 mins', label: 'Average Delivery Time' },
          { value: '94%', label: 'Plastic-Free Packaging' },
          { value: '50,000+', label: 'Active Weekly Households' },
        ].map((metric) => (
          <div
            key={metric.label}
            className="bg-gradient-to-br from-emerald-50 to-white rounded-3xl border border-emerald-100 p-6 text-center shadow-xs"
          >
            <p className="font-display text-3xl sm:text-4xl font-extrabold text-emerald-700">
              {metric.value}
            </p>
            <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">{metric.label}</p>
          </div>
        ))}
      </div>

      {/* Pillars */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            Built on Three Core Commitments
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: HeartHandshake,
              title: 'Fair Farmer Partnerships',
              desc: 'We pay growers up to 35% above traditional wholesale rates with transparent multi-season contracts.',
            },
            {
              icon: Recycle,
              title: 'Zero-Waste Cold Chain',
              desc: 'Insulated returnable pouches, compostable produce punnets, and real-time demand forecasting cut food waste by 68%.',
            },
            {
              icon: Truck,
              title: '100% Electric Last-Mile',
              desc: 'Every SnapBasket neighborhood courier rides a zero-emission e-bike or compact electric delivery van.',
            },
          ].map((pillar) => (
            <div
              key={pillar.title}
              className="bg-white rounded-3xl border border-slate-200/80 p-7 shadow-xs space-y-3"
            >
              <div className="h-12 w-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <pillar.icon className="h-6 w-6" />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900">{pillar.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{pillar.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Quality Standards Banner */}
      <div className="rounded-3xl bg-emerald-900 text-white p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-start gap-4 max-w-2xl">
          <div className="h-12 w-12 rounded-2xl bg-emerald-800 text-emerald-300 flex items-center justify-center shrink-0">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-display text-2xl font-extrabold">Our Clean-Label Standard</h3>
            <p className="text-sm text-emerald-100 mt-1.5 leading-relaxed">
              We ban 150+ artificial preservatives, synthetic dyes, high-fructose corn syrup, and
              hydrogenated oils across every single product on SnapBasket.
            </p>
          </div>
        </div>
        <Link
          to="/products"
          className="px-6 py-3.5 rounded-xl bg-white text-emerald-900 font-bold text-sm hover:bg-emerald-50 transition-colors shrink-0"
        >
          Browse All Products
        </Link>
      </div>
    </div>
  );
}
