import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingBasket,
  Heart,
  MapPin,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
  Package,
  LayoutDashboard,
  LogOut,
  Sparkles,
  LogIn,
  UserPlus,
  ArrowRight,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { getEffectivePrice } from '../../services/firestoreService';
import { Logo } from '../common/Logo';
import { ProductImage } from '../common/ProductImage';

const LOCATIONS = [
  'Bengaluru, 560038',
  'Mumbai, 400050',
  'New Delhi, 110016',
  'Hyderabad, 500081',
  'Pune, 411004',
];

export function Navbar() {
  const {
    categories,
    products,
    cartCount,
    cartSubtotal,
    wishlist,
    user,
    logout,
    deliveryLocation,
    setDeliveryLocation,
    setIsCartDrawerOpen,
  } = useStore();

  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [locationMenuOpen, setLocationMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const searchRef = useRef(null);
  const accountRef = useRef(null);
  const locationRef = useRef(null);
  const categoriesRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowSuggestions(false);
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountMenuOpen(false);
      if (locationRef.current && !locationRef.current.contains(e.target)) setLocationMenuOpen(false);
      if (categoriesRef.current && !categoriesRef.current.contains(e.target)) setCategoriesOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const suggestions = searchQuery.trim()
    ? products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.categoryName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.brand.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 5)
    : [];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setShowSuggestions(false);
    setMobileMenuOpen(false);
    navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
      {/* Top Announcement Bar */}
      <div className="bg-emerald-900 text-emerald-50 text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 truncate">
            <Sparkles className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
            <span className="truncate">
              Free express 20-min delivery on orders over <strong>₹499</strong> · Use code{' '}
              <span className="font-mono font-bold text-emerald-300 bg-emerald-800/80 px-1.5 py-0.5 rounded">
                FRESH20
              </span>{' '}
              for 20% off
            </span>
          </div>
          <div className="hidden md:flex items-center gap-4 shrink-0 text-emerald-200">
            <Link to="/orders" className="hover:text-white transition-colors">
              Track Order
            </Link>
            {user?.role === 'admin' && (
              <>
                <span>·</span>
                <Link to="/admin" className="hover:text-white transition-colors inline-flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin Portal
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-2 lg:gap-5">
        {/* Left: Mobile Toggle + Logo + Location */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-1.5 sm:p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5 sm:h-6 sm:w-6" /> : <Menu className="h-5 w-5 sm:h-6 sm:w-6" />}
          </button>

          <Link to="/" className="shrink-0">
            <span className="sm:hidden">
              <Logo size="sm" />
            </span>
            <span className="hidden sm:inline-flex">
              <Logo size="md" showTagline />
            </span>
          </Link>

          {/* Delivery Location Selector */}
          <div ref={locationRef} className="relative hidden xl:block ml-2">
            <button
              type="button"
              onClick={() => setLocationMenuOpen(!locationMenuOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50/80 hover:bg-emerald-100/70 border border-emerald-200/70 text-left transition-colors"
            >
              <MapPin className="h-4 w-4 text-emerald-600 shrink-0" />
              <div className="leading-tight">
                <span className="block text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                  15–20 Min Delivery
                </span>
                <span className="text-xs font-bold text-slate-800 inline-flex items-center gap-1">
                  {deliveryLocation}
                  <ChevronDown className="h-3 w-3 text-slate-500" />
                </span>
              </div>
            </button>

            {locationMenuOpen && (
              <div className="absolute left-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 animate-fade-up">
                <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Select Delivery Hub
                </p>
                {LOCATIONS.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => {
                      setDeliveryLocation(loc);
                      setLocationMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm flex items-center justify-between transition-colors ${
                      deliveryLocation === loc
                        ? 'bg-emerald-50 text-emerald-700 font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{loc}</span>
                    {deliveryLocation === loc && (
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Center: Search Bar (Desktop & Tablet) */}
        <div ref={searchRef} className="relative hidden md:block flex-1 max-w-lg">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setShowSuggestions(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
              }}
              placeholder="Search fresh produce, snacks, beverages..."
              className="w-full pl-10 pr-20 py-2.5 rounded-2xl bg-slate-100/80 hover:bg-slate-100 focus:bg-white border border-transparent focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
            >
              Search
            </button>
          </form>

          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50">
              <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Quick Matches
              </div>
              {suggestions.map((item) => (
                <Link
                  key={item.id}
                  to={`/product/${item.id}`}
                  onClick={() => setShowSuggestions(false)}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-emerald-50/60 transition-colors"
                >
                  <ProductImage
                    src={item.image}
                    alt={item.name}
                    className="h-10 w-10 rounded-lg object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.categoryName} · {item.unit}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-emerald-700">₹{getEffectivePrice(item)}</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right: Wishlist, Login/Register OR User Profile Dropdown, Cart */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Wishlist */}
          <Link
            to="/wishlist"
            className="relative p-2 sm:p-2.5 rounded-xl text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
            aria-label="Wishlist"
            title="Wishlist"
          >
            <Heart className="h-5 w-5" />
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 h-5 min-w-[20px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* Auth Buttons OR Logged-in User Profile Dropdown */}
          {user ? (
            <div ref={accountRef} className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                className="flex items-center gap-2 px-1.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border border-emerald-200 bg-emerald-50/60 hover:bg-emerald-100/70 text-slate-800 transition-all"
                aria-label="User profile menu"
              >
                <div className="h-7 w-7 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden sm:block text-left leading-tight">
                  <span className="block text-[10px] text-emerald-700 font-semibold">
                    {user.role === 'admin' ? 'Admin' : 'Member'}
                  </span>
                  <span className="text-xs font-bold text-slate-900 max-w-[90px] truncate block">
                    {user.name.split(' ')[0]}
                  </span>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-slate-500 hidden sm:block" />
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 animate-fade-up">
                  <div className="px-3 py-2.5 border-b border-slate-100 mb-1">
                    <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>
                  <Link
                    to="/dashboard"
                    onClick={() => setAccountMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    User Dashboard
                  </Link>
                  <Link
                    to="/orders"
                    onClick={() => setAccountMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                  >
                    <Package className="h-4 w-4" />
                    My Orders
                  </Link>
                  <Link
                    to="/wishlist"
                    onClick={() => setAccountMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                  >
                    <Heart className="h-4 w-4" />
                    Wishlist ({wishlist.length})
                  </Link>
                  {user.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      Admin Dashboard
                    </Link>
                  )}
                  <div className="border-t border-slate-100 mt-1 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setAccountMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl border border-slate-200 hover:border-emerald-300 bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 text-xs font-bold transition-colors"
              >
                <LogIn className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-600" />
                <span>Login</span>
              </Link>
              <Link
                to="/register"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold transition-colors"
              >
                <UserPlus className="h-4 w-4 text-emerald-700" />
                <span>Register</span>
              </Link>
            </div>
          )}

          {/* Shopping Cart Icon with Live Item Count */}
          <button
            type="button"
            onClick={() => setIsCartDrawerOpen(true)}
            className="inline-flex items-center gap-2 sm:gap-2.5 px-2.5 sm:px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-600/20 transition-all active:scale-95"
            aria-label="Open shopping cart"
          >
            <div className="relative">
              <ShoppingBasket className="h-5 w-5" />
              <span className="absolute -top-1.5 -right-1.5 h-4 min-w-[16px] px-1 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold flex items-center justify-center">
                {cartCount}
              </span>
            </div>
            <div className="hidden sm:flex flex-col text-left leading-none">
              <span className="text-[10px] text-emerald-100 font-medium">Cart</span>
              <span className="text-xs font-extrabold">₹{cartSubtotal}</span>
            </div>
          </button>
        </div>
      </div>

      {/* Desktop Sub-Nav Links (Home, Shop, Categories Dropdown, All Products, About Us, Contact) */}
      <nav className="hidden lg:block border-t border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-12">
          <div className="flex items-center gap-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700 font-semibold'
                    : 'text-slate-600 hover:text-emerald-700 hover:bg-slate-50'
                }`
              }
            >
              Home
            </NavLink>

            <NavLink
              to="/shop"
              className={({ isActive }) =>
                `px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700 font-semibold'
                    : 'text-slate-600 hover:text-emerald-700 hover:bg-slate-50'
                }`
              }
            >
              Shop
            </NavLink>

            {/* Categories Dropdown */}
            <div
              ref={categoriesRef}
              className="relative"
              onMouseEnter={() => setCategoriesOpen(true)}
              onMouseLeave={() => setCategoriesOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCategoriesOpen(!categoriesOpen)}
                className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  categoriesOpen
                    ? 'bg-emerald-50 text-emerald-700 font-semibold'
                    : 'text-slate-600 hover:text-emerald-700 hover:bg-slate-50'
                }`}
              >
                <span>Categories</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    categoriesOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {categoriesOpen && (
                <div className="absolute left-0 top-full pt-1.5 w-[680px] z-50">
                  <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 animate-fade-up">
                    <div className="flex items-center justify-between px-2 pb-3 mb-2 border-b border-slate-100">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        All {categories.length} Grocery Categories
                      </span>
                      <Link
                        to="/categories"
                        onClick={() => setCategoriesOpen(false)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
                      >
                        View All Categories <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 max-h-[380px] overflow-y-auto">
                      {categories.map((cat) => (
                        <Link
                          key={cat.id}
                          to={`/shop?category=${cat.id}`}
                          onClick={() => setCategoriesOpen(false)}
                          className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-emerald-50/80 transition-colors group"
                        >
                          <div className="h-9 w-9 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                            <ProductImage
                              src={cat.image}
                              alt={cat.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-800 group-hover:text-emerald-700 truncate">
                              {cat.name}
                            </p>
                            <p className="text-[10px] text-slate-500 truncate">{cat.tagline}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <NavLink
              to="/products"
              className={({ isActive }) =>
                `px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700 font-semibold'
                    : 'text-slate-600 hover:text-emerald-700 hover:bg-slate-50'
                }`
              }
            >
              All Products
            </NavLink>

            <NavLink
              to="/about"
              className={({ isActive }) =>
                `px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700 font-semibold'
                    : 'text-slate-600 hover:text-emerald-700 hover:bg-slate-50'
                }`
              }
            >
              About Us
            </NavLink>

            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700 font-semibold'
                    : 'text-slate-600 hover:text-emerald-700 hover:bg-slate-50'
                }`
              }
            >
              Contact
            </NavLink>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-500">
            <Link to="/orders" className="hover:text-emerald-700 font-medium transition-colors">
              My Orders
            </Link>
            <Link to="/cart" className="hover:text-emerald-700 font-medium transition-colors">
              View Cart
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4 animate-fade-up max-h-[82vh] overflow-y-auto">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search fresh groceries..."
              className="w-full pl-10 pr-20 py-2.5 rounded-xl bg-slate-100 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
            >
              Go
            </button>
          </form>

          <div className="grid grid-cols-2 gap-2">
            {[
              { to: '/', label: 'Home' },
              { to: '/shop', label: 'Shop' },
              { to: '/products', label: 'All Products' },
              { to: '/about', label: 'About Us' },
              { to: '/contact', label: 'Contact' },
              { to: '/orders', label: 'My Orders' },
            ].map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-xl text-sm font-medium ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 font-semibold'
                      : 'text-slate-700 bg-slate-50 hover:bg-slate-100'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          {/* Mobile Categories Accordion */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setMobileCategoriesOpen(!mobileCategoriesOpen)}
              className="w-full flex items-center justify-between px-4 py-2.5 bg-slate-50 text-sm font-semibold text-slate-800"
            >
              <span>Categories</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${mobileCategoriesOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {mobileCategoriesOpen && (
              <div className="p-2 grid grid-cols-2 gap-1.5 bg-white">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/shop?category=${cat.id}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    {cat.name}
                  </Link>
                ))}
                <Link
                  to="/categories"
                  onClick={() => setMobileMenuOpen(false)}
                  className="col-span-2 px-3 py-2 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 text-center"
                >
                  View All {categories.length} Categories
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Auth Links */}
          {!user && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-800"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
