import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Eye,
  X,
  Upload,
  Star,
  UserCheck,
  UserX,
  Database,
  ShieldCheck,
  CheckCircle2,
  Tag,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { firestoreService } from '../../services/firestoreService';
import { storageService } from '../../services/storageService';
import { ProductImage } from '../common/ProductImage';

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

export function ManageCategoriesPanel() {
  const { categories, products, addCategory, deleteCategory, addToast } = useStore();
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [image, setImage] = useState(
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80'
  );
  const [uploading, setUploading] = useState(false);

  const handleCatImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await storageService.uploadImage(file, 'categories');
      setImage(url);
      addToast('Category image ready');
    } catch (err) {
      addToast(err?.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    await addCategory({ name: name.trim(), tagline: tagline.trim() || 'Fresh essentials', image });
    setName('');
    setTagline('');
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleAdd}
        className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4"
      >
        <h3 className="font-display font-bold text-lg text-slate-900">Add Category</h3>
        <div>
          <label className="text-xs font-bold text-slate-600 block mb-1">Category Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Organic Staples"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-slate-600 block mb-1">Tagline</label>
          <input
            type="text"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Short aisle description"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-emerald-500"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-600">Category Image</label>
            <label className="text-xs font-bold text-emerald-700 cursor-pointer inline-flex items-center gap-1">
              <Upload className="h-3.5 w-3.5" />
              {uploading ? 'Uploading...' : 'Upload'}
              <input type="file" accept="image/*" onChange={handleCatImage} className="hidden" />
            </label>
          </div>
          <input
            type="url"
            required
            value={image}
            onChange={(e) => setImage(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none focus:border-emerald-500"
          />
        </div>
        <button
          type="submit"
          disabled={uploading}
          className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
        >
          <Plus className="h-4 w-4" />
          Add Category
        </button>
      </form>

      <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs">
        <h3 className="font-display font-bold text-lg text-slate-900 mb-4">
          All Categories ({categories.length})
        </h3>
        <div className="grid sm:grid-cols-2 gap-3">
          {categories.map((cat) => {
            const count = products.filter((p) => p.category === cat.id).length;
            return (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-slate-100 bg-[#F8FAF7]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-11 w-11 rounded-xl overflow-hidden bg-white shrink-0">
                    <ProductImage src={cat.image} alt={cat.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-900 truncate">{cat.name}</p>
                    <p className="text-xs text-slate-500">{count} products</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteCategory(cat.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  aria-label="Delete category"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ManageOrdersPanel() {
  const { orders, updateOrderStatus } = useStore();
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const visibleOrders =
    statusFilter === 'All' ? orders : orders.filter((o) => o.status === statusFilter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {['All', ...ORDER_STATUSES].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
              statusFilter === st
                ? 'bg-emerald-600 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-emerald-300'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <th className="py-3.5 px-5">Order ID</th>
                <th className="py-3.5 px-4">Customer Details</th>
                <th className="py-3.5 px-4">Payment</th>
                <th className="py-3.5 px-4">Total</th>
                <th className="py-3.5 px-4">Order Status</th>
                <th className="py-3.5 px-5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {visibleOrders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50/60">
                  <td className="py-4 px-5 font-display font-bold text-slate-900">#{order.id}</td>
                  <td className="py-4 px-4">
                    <p className="font-semibold text-slate-900">{order.customerName}</p>
                    <p className="text-xs text-slate-500">
                      {order.customerPhone || order.customerEmail}
                    </p>
                  </td>
                  <td className="py-4 px-4 text-xs text-slate-600">
                    <span className="block font-semibold text-slate-800">{order.paymentMethod}</span>
                    {order.paymentStatus && <span className="text-emerald-700">{order.paymentStatus}</span>}
                  </td>
                  <td className="py-4 px-4 font-bold text-emerald-700">₹{order.total}</td>
                  <td className="py-4 px-4">
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800 outline-none focus:border-emerald-500"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-4 px-5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order & Customer Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={() => setSelectedOrder(null)} />
          <div className="relative z-10 bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-lg p-6 space-y-4 max-h-[88vh] overflow-y-auto animate-fade-up">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-slate-900">
                Order #{selectedOrder.id}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-4 rounded-2xl bg-[#F8FAF7] border border-emerald-100 text-xs space-y-1.5">
              <p><strong>Customer:</strong> {selectedOrder.customerName}</p>
              <p><strong>Email:</strong> {selectedOrder.customerEmail}</p>
              {selectedOrder.customerPhone && <p><strong>Mobile:</strong> {selectedOrder.customerPhone}</p>}
              <p><strong>Delivery Address:</strong> {selectedOrder.address}</p>
              <p><strong>Payment:</strong> {selectedOrder.paymentMethod} {selectedOrder.transactionId ? `(${selectedOrder.transactionId})` : ''}</p>
            </div>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
              {(selectedOrder.items || []).map((item, i) => (
                <div key={i} className="p-3 flex items-center justify-between text-xs bg-white">
                  <span className="font-semibold text-slate-800">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-bold text-slate-900">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-slate-100">
              <span className="font-bold text-sm text-slate-700">Total Amount</span>
              <span className="font-display text-xl font-extrabold text-emerald-700">
                ₹{selectedOrder.total}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ManageCustomersPanel() {
  const { customers, orders, updateCustomerAccountStatus } = useStore();
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const getCustomerOrders = (cust) =>
    orders.filter(
      (o) =>
        (cust.uid && o.userId === cust.uid) ||
        (cust.email && o.customerEmail?.toLowerCase() === cust.email.toLowerCase())
    );

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <th className="py-3.5 px-5">Customer</th>
                <th className="py-3.5 px-4">Mobile &amp; City</th>
                <th className="py-3.5 px-4">Orders</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {customers.map((cust) => {
                const custOrders = getCustomerOrders(cust);
                const isActive = (cust.accountStatus || 'active') === 'active';
                return (
                  <tr key={cust.uid} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-5">
                      <p className="font-bold text-slate-900">{cust.name}</p>
                      <p className="text-xs text-slate-500">{cust.email}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      <p>{cust.phone || '—'}</p>
                      <p className="text-slate-400">{cust.city || 'India'}</p>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800">{custOrders.length}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {isActive ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => setSelectedCustomer(cust)}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                      >
                        View Orders
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateCustomerAccountStatus(cust.uid, isActive ? 'suspended' : 'active')
                        }
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold ${
                          isActive
                            ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        {isActive ? <UserX className="h-3.5 w-3.5" /> : <UserCheck className="h-3.5 w-3.5" />}
                        {isActive ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedCustomer && (
        <div className="bg-white rounded-3xl border border-emerald-200 p-6 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-lg text-slate-900">
              Orders by {selectedCustomer.name}
            </h3>
            <button
              type="button"
              onClick={() => setSelectedCustomer(null)}
              className="text-xs font-bold text-slate-500 hover:text-slate-800"
            >
              Close
            </button>
          </div>
          {getCustomerOrders(selectedCustomer).length === 0 ? (
            <p className="text-sm text-slate-500">No orders placed by this customer yet.</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {getCustomerOrders(selectedCustomer).map((ord) => (
                <div key={ord.id} className="p-3.5 rounded-2xl bg-[#F8FAF7] border border-emerald-100 text-xs space-y-1">
                  <div className="flex justify-between font-bold text-slate-900">
                    <span>#{ord.id}</span>
                    <span className="text-emerald-700">₹{ord.total}</span>
                  </div>
                  <p className="text-slate-500">Status: {ord.status} · {ord.items.length} items</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function ManageInventoryPanel() {
  const { products, updateProduct, storeSettings } = useStore();
  const [onlyLow, setOnlyLow] = useState(false);
  const threshold = Number(storeSettings.lowStockThreshold ?? 25);

  const list = onlyLow ? products.filter((p) => p.stock < threshold) : products;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
      <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display font-bold text-lg text-slate-900">Live Stock &amp; Inventory</h3>
          <p className="text-xs text-slate-500">Low-stock alert threshold: under {threshold} units</p>
        </div>
        <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyLow}
            onChange={(e) => setOnlyLow(e.target.checked)}
            className="accent-amber-600"
          />
          Show Low Stock Only
        </label>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100">
              <th className="py-3 px-5">Product</th>
              <th className="py-3 px-4">Current Stock</th>
              <th className="py-3 px-5 text-right">Quick Restock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {list.map((p) => (
              <tr key={p.id}>
                <td className="py-3 px-5 font-semibold text-slate-900">
                  {p.name} <span className="text-xs text-slate-400">({p.categoryName})</span>
                </td>
                <td className="py-3 px-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      p.stock === 0
                        ? 'bg-rose-100 text-rose-700'
                        : p.stock < threshold
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {p.stock} units
                  </span>
                </td>
                <td className="py-3 px-5 text-right space-x-1.5">
                  <button
                    type="button"
                    onClick={() => updateProduct(p.id, { stock: Math.max(0, p.stock - 5) })}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-bold hover:bg-slate-50"
                  >
                    -5
                  </button>
                  <button
                    type="button"
                    onClick={() => updateProduct(p.id, { stock: p.stock + 10 })}
                    className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold hover:bg-emerald-100"
                  >
                    +10
                  </button>
                  <button
                    type="button"
                    onClick={() => updateProduct(p.id, { stock: p.stock + 50 })}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                  >
                    +50
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ManageCouponsPanel() {
  const { coupons, saveCoupon, deleteCoupon } = useStore();
  const [form, setForm] = useState({
    code: '',
    type: 'percent',
    value: 15,
    minSubtotal: 299,
    label: '',
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.code.trim()) return;
    await saveCoupon({
      ...form,
      code: form.code.trim().toUpperCase(),
      value: Number(form.value),
      minSubtotal: Number(form.minSubtotal),
      label:
        form.label.trim() ||
        (form.type === 'percent'
          ? `${form.value}% off orders over ₹${form.minSubtotal}`
          : `₹${form.value} off orders over ₹${form.minSubtotal}`),
      active: true,
    });
    setForm({ code: '', type: 'percent', value: 15, minSubtotal: 299, label: '' });
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleCreate}
        className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-3.5"
      >
        <h3 className="font-display font-bold text-lg text-slate-900">Create Coupon</h3>
        <div>
          <label className="text-xs font-bold text-slate-600 block mb-1">Coupon Code</label>
          <input
            type="text"
            required
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            placeholder="SAVE15"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono uppercase outline-none focus:border-emerald-500"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none"
            >
              <option value="percent">Percent (%)</option>
              <option value="fixed">Flat (₹)</option>
              <option value="shipping">Free Delivery</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Value</label>
            <input
              type="number"
              value={form.value}
              onChange={(e) => setForm({ ...form, value: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none"
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-bold text-slate-600 block mb-1">Min Order (₹)</label>
          <input
            type="number"
            value={form.minSubtotal}
            onChange={(e) => setForm({ ...form, minSubtotal: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none"
          />
        </div>
        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
        >
          Save Coupon
        </button>
      </form>

      <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-3">
        <h3 className="font-display font-bold text-lg text-slate-900">Active &amp; Saved Coupons</h3>
        {coupons.map((cp) => (
          <div
            key={cp.code}
            className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#F8FAF7] border border-emerald-100"
          >
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <Tag className="h-4 w-4" />
              </div>
              <div>
                <p className="font-mono font-extrabold text-sm text-slate-900">{cp.code}</p>
                <p className="text-xs text-slate-500">{cp.label}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => saveCoupon({ ...cp, active: cp.active === false })}
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  cp.active !== false ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {cp.active !== false ? 'Active' : 'Paused'}
              </button>
              <button
                type="button"
                onClick={() => deleteCoupon(cp.code)}
                className="p-2 rounded-lg text-slate-400 hover:text-rose-600"
                aria-label="Delete coupon"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ManageReviewsPanel() {
  const { products, updateProduct } = useStore();
  const allReviews = products.flatMap((p) =>
    (p.reviews || []).map((r) => ({
      ...r,
      productId: p.id,
      productName: p.name,
    }))
  );

  const handleDeleteReview = (productId, reviewId) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    const nextReviews = (prod.reviews || []).filter((r) => r.id !== reviewId);
    updateProduct(productId, { reviews: nextReviews });
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
      <h3 className="font-display font-bold text-lg text-slate-900">
        Product Customer Reviews ({allReviews.length})
      </h3>
      <div className="divide-y divide-slate-100">
        {allReviews.map((rev, i) => (
          <div key={`${rev.productId}-${rev.id}-${i}`} className="py-4 flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-900">{rev.author}</span>
                <span className="text-xs text-emerald-700 font-semibold">on {rev.productName}</span>
              </div>
              <div className="flex items-center gap-0.5 text-amber-400 my-1">
                {Array.from({ length: rev.rating || 5 }).map((_, idx) => (
                  <Star key={idx} className="h-3.5 w-3.5 fill-amber-400" />
                ))}
              </div>
              <p className="text-sm text-slate-600">{rev.comment}</p>
            </div>
            <button
              type="button"
              onClick={() => handleDeleteReview(rev.productId, rev.id)}
              className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50"
              aria-label="Remove review"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSettingsPanel() {
  const { storeSettings, saveStoreSettings, seedFirestoreCatalog, addToast } = useStore();
  const [form, setForm] = useState(storeSettings);
  const [seeding, setSeeding] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    await saveStoreSettings({
      ...form,
      freeDeliveryThreshold: Number(form.freeDeliveryThreshold),
      deliveryFee: Number(form.deliveryFee),
      lowStockThreshold: Number(form.lowStockThreshold),
    });
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedFirestoreCatalog();
    } catch (err) {
      addToast(err?.message || 'Seed error', 'error');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSave}
        className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4"
      >
        <h3 className="font-display font-bold text-lg text-slate-900">Store &amp; Delivery Settings</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Store Name</label>
            <input
              type="text"
              value={form.storeName || ''}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Support Email</label>
            <input
              type="email"
              value={form.supportEmail || ''}
              onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">
              Free Delivery Threshold (₹)
            </label>
            <input
              type="number"
              value={form.freeDeliveryThreshold ?? 499}
              onChange={(e) => setForm({ ...form, freeDeliveryThreshold: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Standard Delivery Fee (₹)</label>
            <input
              type="number"
              value={form.deliveryFee ?? 39}
              onChange={(e) => setForm({ ...form, deliveryFee: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Low-Stock Alert Limit</label>
            <input
              type="number"
              value={form.lowStockThreshold ?? 25}
              onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Express ETA</label>
            <input
              type="text"
              value={form.expressEta || ''}
              onChange={(e) => setForm({ ...form, expressEta: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none"
            />
          </div>
        </div>
        <button
          type="submit"
          className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-2"
        >
          <CheckCircle2 className="h-4 w-4" />
          Save Settings
        </button>
      </form>

      <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-emerald-800">
          <ShieldCheck className="h-5 w-5" />
          <h3 className="font-display font-bold text-lg text-slate-900">Security &amp; Firestore Sync</h3>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Admin privileges are strictly verified via Firebase Auth Custom Claims (
          <code className="font-mono bg-slate-100 px-1 rounded">admin: true</code>) or trusted
          backend verification—users cannot elevate their own role in Firestore.
        </p>
        {firestoreService.isConfigured && (
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeed}
            className="w-full py-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold inline-flex items-center justify-center gap-2"
          >
            <Database className="h-4 w-4" />
            {seeding ? 'Syncing Catalog...' : 'Seed 15 Categories & 45 Products to Firestore'}
          </button>
        )}
      </div>
    </div>
  );
}
