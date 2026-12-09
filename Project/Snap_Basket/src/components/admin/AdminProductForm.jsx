import React, { useState, useEffect } from 'react';
import { Upload, CheckCircle2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { getEffectivePrice } from '../../services/firestoreService';
import { storageService } from '../../services/storageService';
import { ProductImage } from '../common/ProductImage';

const DEFAULT_FORM = {
  name: '',
  brand: '',
  category: 'fruits',
  price: '',
  discountPrice: '',
  unit: '500 g pack',
  stock: 40,
  badge: 'Fresh Arrival',
  image:
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80',
  description: '',
};

export function AdminProductForm({ initialProduct = null, onSaved, onCancel }) {
  const { categories, addProduct, updateProduct, addToast } = useStore();
  const [form, setForm] = useState(DEFAULT_FORM);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (initialProduct) {
      setForm({
        name: initialProduct.name,
        brand: initialProduct.brand || '',
        category: initialProduct.category || categories[0]?.id || 'fruits',
        price: initialProduct.price,
        discountPrice: getEffectivePrice(initialProduct),
        unit: initialProduct.unit || '500 g pack',
        stock: initialProduct.stock,
        badge: initialProduct.badge || '',
        image: initialProduct.image,
        description: initialProduct.description || '',
      });
    } else {
      setForm(DEFAULT_FORM);
    }
    setUploadProgress(0);
  }, [initialProduct, categories]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const downloadUrl = await storageService.uploadImage(file, 'products', (pct) => {
        setUploadProgress(pct);
      });
      setForm((prev) => ({ ...prev, image: downloadUrl }));
      addToast(
        storageService.isConfigured
          ? 'Image uploaded to Firebase Storage!'
          : 'Image ready (connect .env for Firebase Cloud Storage).'
      );
    } catch (err) {
      addToast(err?.message || 'Image upload failed', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const catObj = categories.find((c) => c.id === form.category) || categories[0];
    const mrp = Number(form.price);
    const selling = Number(form.discountPrice || form.price);
    const payload = {
      ...form,
      categoryName: catObj?.name || 'Fruits',
      price: mrp,
      discountPrice: selling,
      stock: Number(form.stock),
      badge: form.badge.trim() || null,
    };

    if (initialProduct) {
      await updateProduct(initialProduct.id, payload);
    } else {
      await addProduct(payload);
      setForm(DEFAULT_FORM);
    }
    if (onSaved) onSaved();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-xs font-bold text-slate-600 block mb-1">Product Name</label>
        <input
          type="text"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="e.g. Organic Alphonso Mangoes"
          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-emerald-500"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-bold text-slate-600 block mb-1">Brand</label>
          <input
            type="text"
            required
            value={form.brand}
            onChange={(e) => setForm({ ...form, brand: e.target.value })}
            placeholder="e.g. Amul, Tata Sampann"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-slate-600 block mb-1">Category</label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-emerald-500"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="text-xs font-bold text-slate-600 block mb-1">MRP Price (₹)</label>
          <input
            type="number"
            step="1"
            min="1"
            required
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-slate-600 block mb-1">Discount Price (₹)</label>
          <input
            type="number"
            step="1"
            min="1"
            required
            value={form.discountPrice}
            onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-slate-600 block mb-1">Stock Qty</label>
          <input
            type="number"
            min="0"
            required
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Firebase Storage Upload */}
      <div className="p-3.5 rounded-2xl bg-[#F8FAF7] border border-emerald-100 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <label className="text-xs font-bold text-slate-700">
            Product Image (Firebase Storage)
          </label>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer transition-colors">
            <Upload className="h-3.5 w-3.5" />
            <span>{isUploading ? `Uploading ${uploadProgress}%` : 'Upload File'}</span>
            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </label>
        </div>
        {isUploading && (
          <div className="h-1.5 w-full rounded-full bg-emerald-100 overflow-hidden">
            <div
              className="h-full bg-emerald-600 transition-all"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        )}
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl overflow-hidden bg-white border border-slate-200 shrink-0">
            <ProductImage src={form.image} alt="Preview" className="h-full w-full object-cover" />
          </div>
          <input
            type="url"
            required
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            placeholder="Or paste HTTPS / Firebase Storage URL"
            className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-bold text-slate-600 block mb-1">Unit / Weight</label>
          <input
            type="text"
            required
            value={form.unit}
            onChange={(e) => setForm({ ...form, unit: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-slate-600 block mb-1">Badge (Optional)</label>
          <input
            type="text"
            value={form.badge}
            onChange={(e) => setForm({ ...form, badge: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-emerald-500"
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-bold text-slate-600 block mb-1">Description</label>
        <textarea
          rows={3}
          required
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-emerald-500"
        />
      </div>

      <div className="flex gap-3 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-3 rounded-xl border border-slate-200 text-slate-700 font-bold text-sm hover:bg-slate-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isUploading}
          className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2"
        >
          <CheckCircle2 className="h-4 w-4" />
          {initialProduct ? 'Save Product Changes' : 'Publish Product'}
        </button>
      </div>
    </form>
  );
}
