import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Leaf,
  Truck,
  ShieldCheck,
  Headphones,
  ArrowRight,
  Mail,
  Phone,
  MapPin,
  Facebook,
  Instagram,
  Twitter,
  Youtube,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { useStore } from '../../context/StoreContext';

export function Footer() {
  const { addToast } = useStore();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    addToast(`Subscribed ${email} to weekly farm-fresh deals!`);
    setEmail('');
  };

  return (
    <footer className="bg-white border-t border-slate-200 mt-16">
      {/* Trust Highlights Strip */}
      <div className="bg-emerald-50/70 border-b border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Truck, title: '20-Min Express Delivery', desc: 'Temperature-controlled hubs near you' },
            { icon: Leaf, title: '100% Farm-Fresh Guarantee', desc: 'Handpicked produce every morning' },
            { icon: ShieldCheck, title: 'Secure Checkout', desc: 'Encrypted payments & instant refunds' },
            { icon: Headphones, title: '24/7 Live Support', desc: 'Real grocery specialists ready to help' },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <item.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display font-bold text-sm text-slate-900">{item.title}</p>
                <p className="text-xs text-slate-600 mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-4">
          <Logo size="lg" showTagline />
          <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
            SnapBasket connects local organic farms, artisan bakeries, and everyday pantry essentials
            directly to your kitchen in minutes.
          </p>
          <div className="space-y-2 text-xs text-slate-600 pt-1">
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-emerald-600" />
              480 Howard St, Suite 300, San Francisco, CA 94105
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-emerald-600" />
              +1 (800) 555-SNAP (7627)
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-emerald-600" />
              care@snapbasket.com
            </p>
          </div>

          {/* Social Media Icons */}
          <div className="flex items-center gap-2.5 pt-2">
            {[
              { name: 'Facebook', icon: Facebook, href: 'https://facebook.com' },
              { name: 'Instagram', icon: Instagram, href: 'https://instagram.com' },
              { name: 'Twitter', icon: Twitter, href: 'https://x.com' },
              { name: 'YouTube', icon: Youtube, href: 'https://youtube.com' },
            ].map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.name}
                className="h-9 w-9 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200/70 flex items-center justify-center transition-all"
              >
                <social.icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          <h4 className="font-display font-bold text-sm text-slate-900 uppercase tracking-wider mb-4">
            Marketplace
          </h4>
          <ul className="space-y-2.5 text-sm text-slate-600">
            <li><Link to="/shop" className="hover:text-emerald-700 transition-colors">Shop Groceries</Link></li>
            <li><Link to="/products" className="hover:text-emerald-700 transition-colors">All Products</Link></li>
            <li><Link to="/categories" className="hover:text-emerald-700 transition-colors">Categories</Link></li>
            <li><Link to="/wishlist" className="hover:text-emerald-700 transition-colors">Saved Wishlist</Link></li>
            <li><Link to="/cart" className="hover:text-emerald-700 transition-colors">Shopping Cart</Link></li>
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h4 className="font-display font-bold text-sm text-slate-900 uppercase tracking-wider mb-4">
            Useful Links
          </h4>
          <ul className="space-y-2.5 text-sm text-slate-600">
            <li><Link to="/dashboard" className="hover:text-emerald-700 transition-colors">User Dashboard</Link></li>
            <li><Link to="/orders" className="hover:text-emerald-700 transition-colors">My Orders</Link></li>
            <li><Link to="/about" className="hover:text-emerald-700 transition-colors">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-emerald-700 transition-colors">Contact Us</Link></li>
            <li><Link to="/login" className="hover:text-emerald-700 transition-colors">Sign In</Link></li>
          </ul>
        </div>

        <div className="lg:col-span-4">
          <h4 className="font-display font-bold text-sm text-slate-900 uppercase tracking-wider mb-3">
            Weekly Harvest Club
          </h4>
          <p className="text-sm text-slate-600 mb-4">
            Get seasonal farm picks, exclusive promo codes, and chef recipes every Friday.
          </p>
          <form onSubmit={handleSubscribe} className="flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center gap-1 transition-colors shrink-0"
            >
              <span>Join</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
          <p className="text-[11px] text-slate-400 mt-2.5">
            Unsubscribe anytime. Zero spam, only fresh savings.
          </p>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-slate-100 bg-[#F8FAF7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} SnapBasket Fresh Markets Inc. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/about" className="hover:text-emerald-700">Privacy Policy</Link>
            <Link to="/about" className="hover:text-emerald-700">Terms of Service</Link>
            <Link to="/contact" className="hover:text-emerald-700">Freshness Guarantee</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
