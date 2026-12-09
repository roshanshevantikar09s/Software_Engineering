import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Heart,
  Award,
  MapPin,
  User,
  ShoppingBasket,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

export function UserDashboardPage() {
  const { user, updateProfile, orders, wishlistProducts, cartCount } = useStore();

  const activeUser = user || {
    name: 'SnapBasket Shopper',
    email: 'shopper@snapbasket.com',
    phone: '+91 98450 12345',
    address: '402 Indiranagar 100ft Rd',
    city: 'Bengaluru, KA',
    zip: '560038',
    role: 'user',
    rewardPoints: 250,
    memberSince: '2026',
  };

  const [profileForm, setProfileForm] = useState({
    name: activeUser.name || '',
    phone: activeUser.phone || '',
    address: activeUser.address || '',
    city: activeUser.city || '',
  });

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
        address: user.address || '',
        city: user.city || '',
      });
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    await updateProfile(profileForm);
  };

  const latestOrder = orders[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Breadcrumbs items={[{ label: 'User Dashboard' }]} />

      {/* Welcome Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-emerald-800 via-emerald-700 to-green-700 p-6 sm:p-10 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-lg">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-white/15 backdrop-blur-xs border border-white/25 flex items-center justify-center font-display text-2xl font-extrabold">
            {activeUser.name.charAt(0)}
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">
              SnapBasket Member Since {activeUser.memberSince || '2025'}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-0.5">
              Hello, {activeUser.name}
            </h1>
            <p className="text-sm text-emerald-100">{activeUser.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 border border-white/25 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="h-4 w-4 text-emerald-200" />
            Role: {activeUser.role || 'user'}
          </span>
          <Link
            to="/shop"
            className="px-5 py-2.5 rounded-xl bg-white text-emerald-900 hover:bg-emerald-50 text-xs font-bold inline-flex items-center gap-2 transition-colors"
          >
            <span>Start Grocery Run</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {[
          {
            label: 'Total Orders',
            value: orders.length,
            icon: Package,
            to: '/orders',
            color: 'bg-emerald-50 text-emerald-700',
          },
          {
            label: 'Saved Wishlist',
            value: wishlistProducts.length,
            icon: Heart,
            to: '/wishlist',
            color: 'bg-rose-50 text-rose-600',
          },
          {
            label: 'Items in Basket',
            value: cartCount,
            icon: ShoppingBasket,
            to: '/cart',
            color: 'bg-sky-50 text-sky-700',
          },
          {
            label: 'Reward Points',
            value: activeUser.rewardPoints || 1420,
            icon: Award,
            to: '/shop',
            color: 'bg-amber-50 text-amber-700',
          },
        ].map((stat) => (
          <Link
            key={stat.label}
            to={stat.to}
            className="bg-white rounded-2xl border border-slate-200/80 hover:border-emerald-300 p-5 shadow-xs transition-all flex items-center gap-4"
          >
            <div className={`h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 ${stat.color}`}>
              <stat.icon className="h-6 w-6" />
            </div>
            <div>
              <p className="font-display text-2xl font-extrabold text-slate-900">{stat.value}</p>
              <p className="text-xs font-medium text-slate-500">{stat.label}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Account & Delivery Preferences */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-5"
        >
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-slate-900">Profile &amp; Delivery Hub</h2>
              <p className="text-xs text-slate-500">Keep your doorstep instructions up to date</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5">Full Name</label>
              <input
                type="text"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5">Phone Number</label>
              <input
                type="text"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5">Street Address</label>
              <input
                type="text"
                value={profileForm.address}
                onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5">City</label>
              <input
                type="text"
                value={profileForm.city}
                onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-colors"
          >
            Save Profile Changes
          </button>
        </form>

        {/* Latest Order Quick Card */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-lg text-slate-900">Recent Order Status</h2>
              <Link to="/orders" className="text-xs font-bold text-emerald-700 hover:underline">
                View All
              </Link>
            </div>

            {latestOrder ? (
              <div className="p-4 rounded-2xl bg-[#F8FAF7] border border-emerald-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-slate-900">#{latestOrder.id}</span>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                    {latestOrder.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate">{latestOrder.address}</span>
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-emerald-100 text-sm">
                  <span className="text-slate-600">{latestOrder.items.length} items</span>
                  <span className="font-extrabold text-emerald-700">₹{latestOrder.total}</span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">No recent orders placed yet.</p>
            )}
          </div>

          <div className="mt-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <p className="text-xs text-emerald-900 leading-relaxed">
              <strong>SnapFresh Pass Active:</strong> You enjoy zero service fees and priority 15-min
              morning delivery slots.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
