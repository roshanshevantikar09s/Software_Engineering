import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  PlusCircle,
  Grid,
  Package,
  Users,
  Boxes,
  Tag,
  MessageSquare,
  Settings,
  LogOut,
  DollarSign,
  AlertTriangle,
  Pencil,
  Trash2,
  Search,
  X,
  Menu,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getEffectivePrice } from '../services/firestoreService';
import { ProductImage } from '../components/common/ProductImage';
import { SalesAnalyticsChart } from '../components/admin/SalesAnalyticsChart';
import { AdminProductForm } from '../components/admin/AdminProductForm';
import {
  ManageCategoriesPanel,
  ManageOrdersPanel,
  ManageCustomersPanel,
  ManageInventoryPanel,
  ManageCouponsPanel,
  ManageReviewsPanel,
  AdminSettingsPanel,
} from '../components/admin/AdminOperationsPanels';

const SIDEBAR_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Manage Products', icon: ShoppingBag },
  { id: 'add-product', label: 'Add Product', icon: PlusCircle },
  { id: 'categories', label: 'Manage Categories', icon: Grid },
  { id: 'orders', label: 'Manage Orders', icon: Package },
  { id: 'customers', label: 'Manage Customers', icon: Users },
  { id: 'inventory', label: 'Manage Inventory', icon: Boxes },
  { id: 'coupons', label: 'Manage Coupons', icon: Tag },
  { id: 'reviews', label: 'Reviews', icon: MessageSquare },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const {
    user,
    logout,
    categories,
    products,
    orders,
    customers,
    storeSettings,
    deleteProduct,
  } = useStore();

  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);

  const totalSales = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + Number(o.totalAmount ?? o.total ?? 0), 0);

  const lowStockThreshold = Number(storeSettings.lowStockThreshold ?? 25);
  const lowStockProducts = products.filter((p) => p.stock < lowStockThreshold);

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.brand || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.categoryName || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-4 py-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="font-display font-extrabold text-sm text-slate-900 truncate">
              Admin Console
            </p>
            <p className="text-[11px] text-emerald-700 font-semibold truncate">
              {user?.email || 'Verified Admin'}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {SIDEBAR_ITEMS.map((item) => {
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveSection(item.id);
                setSidebarMobileOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                active
                  ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20'
                  : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
              }`}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-100">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  const activeTitle =
    SIDEBAR_ITEMS.find((i) => i.id === activeSection)?.label || 'Dashboard';

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 xl:col-span-2 bg-white rounded-3xl border border-slate-200/80 shadow-xs sticky top-28 overflow-hidden">
          <SidebarContent />
        </aside>

        {/* Main Workspace */}
        <div className="lg:col-span-9 xl:col-span-10 space-y-6">
          {/* Top Bar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 px-5 py-4 flex items-center justify-between gap-4 shadow-2xs">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarMobileOpen(true)}
                className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700"
                aria-label="Open admin menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  SnapBasket Operations
                </span>
                <h1 className="font-display text-2xl font-extrabold text-slate-900">
                  {activeTitle}
                </h1>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveSection('add-product')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs"
            >
              <PlusCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Add Product</span>
            </button>
          </div>

          {/* 1. DASHBOARD OVERVIEW */}
          {activeSection === 'dashboard' && (
            <div className="space-y-6">
              {/* KPI Grid: Total Sales, Total Orders, Total Products, Total Customers, Low Stock */}
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
                {[
                  {
                    label: 'Total Sales',
                    value: `₹${totalSales}`,
                    sub: 'Net confirmed sales',
                    icon: DollarSign,
                    color: 'bg-emerald-50 text-emerald-700',
                  },
                  {
                    label: 'Total Orders',
                    value: orders.length,
                    sub: `${orders.filter((o) => o.status !== 'Delivered').length} active`,
                    icon: Package,
                    color: 'bg-sky-50 text-sky-700',
                  },
                  {
                    label: 'Total Products',
                    value: products.length,
                    sub: `${categories.length} categories`,
                    icon: ShoppingBag,
                    color: 'bg-lime-50 text-lime-700',
                  },
                  {
                    label: 'Total Customers',
                    value: customers.length,
                    sub: 'Registered accounts',
                    icon: Users,
                    color: 'bg-purple-50 text-purple-700',
                  },
                  {
                    label: 'Low Stock Products',
                    value: lowStockProducts.length,
                    sub: `Under ${lowStockThreshold} units`,
                    icon: AlertTriangle,
                    color: 'bg-amber-50 text-amber-700',
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex items-start justify-between gap-2"
                  >
                    <div>
                      <p className="text-xs font-semibold text-slate-500">{kpi.label}</p>
                      <p className="font-display text-2xl font-extrabold text-slate-900 mt-1">
                        {kpi.value}
                      </p>
                      <p className="text-[11px] font-medium text-emerald-700 mt-0.5">{kpi.sub}</p>
                    </div>
                    <div
                      className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${kpi.color}`}
                    >
                      <kpi.icon className="h-5 w-5" />
                    </div>
                  </div>
                ))}
              </div>

              {/* Sales Analytics Chart */}
              <SalesAnalyticsChart orders={orders} categories={categories} products={products} />

              {/* Recent Orders & Low Stock Products */}
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-lg text-slate-900">Recent Orders</h2>
                    <button
                      type="button"
                      onClick={() => setActiveSection('orders')}
                      className="text-xs font-bold text-emerald-700 hover:underline"
                    >
                      Manage All
                    </button>
                  </div>
                  <div className="space-y-3">
                    {orders.slice(0, 5).map((order) => (
                      <div
                        key={order.id}
                        className="p-3.5 rounded-2xl bg-[#F8FAF7] border border-emerald-100 flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            #{order.id} · {order.customerName}
                          </p>
                          <p className="text-xs text-slate-500">
                            {order.items.length} items · {order.paymentMethod}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-extrabold text-emerald-700">₹{order.total}</p>
                          <span className="text-[11px] font-bold text-slate-600">
                            {order.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-lg text-slate-900">
                      Low Stock Products
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveSection('inventory')}
                      className="text-xs font-bold text-amber-700 hover:underline"
                    >
                      Restock
                    </button>
                  </div>
                  {lowStockProducts.length === 0 ? (
                    <p className="text-sm text-slate-500">All products are well-stocked!</p>
                  ) : (
                    <div className="space-y-2.5">
                      {lowStockProducts.slice(0, 5).map((p) => (
                        <div
                          key={p.id}
                          className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200/70 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">{p.name}</p>
                            <p className="text-[11px] text-slate-500">{p.categoryName}</p>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold shrink-0">
                            {p.stock} left
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 2. MANAGE PRODUCTS */}
          {activeSection === 'products' && (
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search catalog products..."
                    className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-emerald-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSection('add-product')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  <PlusCircle className="h-4 w-4" />
                  Add New Product
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100">
                      <th className="py-3.5 px-5">Product</th>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">MRP / Discount</th>
                      <th className="py-3.5 px-4">Stock</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredProducts.map((p) => {
                      const selling = getEffectivePrice(p);
                      return (
                        <tr key={p.id} className="hover:bg-slate-50/60">
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-3">
                              <div className="h-11 w-11 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                                <ProductImage src={p.image} alt={p.name} className="h-full w-full object-cover" />
                              </div>
                              <div>
                                <p className="font-bold text-slate-900">{p.name}</p>
                                <p className="text-xs text-slate-500">
                                  {p.brand} · {p.unit}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-xs font-semibold text-slate-600">
                            {p.categoryName}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-bold text-emerald-700">₹{selling}</span>
                            {p.price > selling && (
                              <span className="ml-2 text-xs text-slate-400 line-through">₹{p.price}</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                p.stock < lowStockThreshold
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {p.stock} units
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingProduct(p)}
                                className="p-2 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-50"
                                aria-label="Edit product"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteProduct(p.id)}
                                className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                                aria-label="Delete product"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. ADD PRODUCT */}
          {activeSection === 'add-product' && (
            <div className="max-w-2xl bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
              <h2 className="font-display text-xl font-extrabold text-slate-900 mb-5">
                Add New Product to Catalog
              </h2>
              <AdminProductForm onSaved={() => setActiveSection('products')} />
            </div>
          )}

          {/* 4. MANAGE CATEGORIES */}
          {activeSection === 'categories' && <ManageCategoriesPanel />}

          {/* 5. MANAGE ORDERS */}
          {activeSection === 'orders' && <ManageOrdersPanel />}

          {/* 6. MANAGE CUSTOMERS */}
          {activeSection === 'customers' && <ManageCustomersPanel />}

          {/* 7. MANAGE INVENTORY */}
          {activeSection === 'inventory' && <ManageInventoryPanel />}

          {/* 8. MANAGE COUPONS */}
          {activeSection === 'coupons' && <ManageCouponsPanel />}

          {/* 9. REVIEWS */}
          {activeSection === 'reviews' && <ManageReviewsPanel />}

          {/* 10. SETTINGS */}
          {activeSection === 'settings' && <AdminSettingsPanel />}
        </div>
      </div>

      {/* Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setEditingProduct(null)}
          />
          <div className="relative z-10 bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg p-6 sm:p-8 max-h-[90vh] overflow-y-auto animate-fade-up">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-xl font-extrabold text-slate-900">Edit Product</h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <AdminProductForm
              initialProduct={editingProduct}
              onSaved={() => setEditingProduct(null)}
              onCancel={() => setEditingProduct(null)}
            />
          </div>
        </div>
      )}

      {/* Mobile Admin Sidebar Drawer */}
      {sidebarMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs"
            onClick={() => setSidebarMobileOpen(false)}
          />
          <aside className="relative bg-white w-72 max-w-full h-full z-10 shadow-2xl">
            <div className="flex justify-end p-2">
              <button
                type="button"
                onClick={() => setSidebarMobileOpen(false)}
                className="p-2 rounded-xl text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <SidebarContent />
          </aside>
        </div>
      )}
    </div>
  );
}
