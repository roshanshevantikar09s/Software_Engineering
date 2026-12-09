import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import { dbClient } from './db';
import {
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  SEED_CUSTOMERS,
  SEED_COUPONS,
  SEED_SETTINGS,
} from '../../server/seedData';

export function getEffectivePrice(product) {
  if (!product) return 0;
  if (
    typeof product.discountPrice === 'number' &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price
  ) {
    return product.discountPrice;
  }
  return Number(product.price || 0);
}

export function normalizeCategory(raw) {
  const categoryId = raw.categoryId || raw.id;
  return {
    ...raw,
    id: categoryId,
    categoryId,
  };
}

export function normalizeProduct(raw) {
  const productId = raw.productId || raw.id;
  const hasExplicitDiscount = typeof raw.discountPrice === 'number';
  const mrp = hasExplicitDiscount
    ? Number(raw.price)
    : Number(raw.originalPrice && raw.originalPrice > raw.price ? raw.originalPrice : raw.price);
  const selling = hasExplicitDiscount ? Number(raw.discountPrice) : Number(raw.price);

  return {
    ...raw,
    id: productId,
    productId,
    price: mrp,
    discountPrice: selling,
    originalPrice: mrp,
    sellingPrice: selling < mrp ? selling : mrp,
    rating: Number(raw.rating ?? 4.8),
    stock: Number(raw.stock ?? 0),
    reviews: raw.reviews || [],
  };
}

export function normalizeOrder(raw) {
  const orderId = raw.orderId || raw.id;
  const created =
    raw.createdAt?.toDate?.()?.toISOString?.() || raw.createdAt || raw.date || new Date().toISOString();
  const items = raw.products || raw.items || [];
  const totalAmount = Number(raw.totalAmount ?? raw.total ?? 0);
  const deliveryAddress = raw.deliveryAddress || raw.address || '';
  const orderStatus = raw.orderStatus || raw.status || 'Confirmed';

  return {
    ...raw,
    id: orderId,
    orderId,
    products: items,
    items,
    totalAmount,
    total: totalAmount,
    deliveryAddress,
    address: deliveryAddress,
    orderStatus,
    status: orderStatus,
    createdAt: created,
    date: created,
  };
}

async function apiJson(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

export const firestoreService = {
  isConfigured: isFirebaseConfigured,

  // --- CATEGORIES ---
  async fetchCategories() {
    if (isFirebaseConfigured && db) {
      const snap = await getDocs(collection(db, 'categories'));
      if (!snap.empty) {
        return snap.docs.map((d) => normalizeCategory({ id: d.id, ...d.data() }));
      }
      return SEED_CATEGORIES.map(normalizeCategory);
    }
    const localCats = await dbClient.fetchCategories();
    return localCats.map(normalizeCategory);
  },

  async createCategory(catInput) {
    const categoryId =
      catInput.categoryId ||
      (catInput.name || 'category').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const payload = {
      categoryId,
      name: catInput.name,
      image: catInput.image,
      tagline: catInput.tagline || 'Fresh daily essentials',
      description: catInput.description || '',
      badge: catInput.badge || 'New Aisle',
      subcategories: catInput.subcategories || [],
    };
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'categories', categoryId), payload);
      return normalizeCategory(payload);
    }
    const res = await apiJson('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return normalizeCategory(res.category || payload);
  },

  async updateCategory(categoryId, updates) {
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'categories', categoryId), updates);
      return normalizeCategory({ categoryId, ...updates });
    }
    const res = await apiJson(`/api/categories/${encodeURIComponent(categoryId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    return normalizeCategory(res.category || { categoryId, ...updates });
  },

  async deleteCategory(categoryId) {
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'categories', categoryId));
      return;
    }
    await fetch(`/api/categories/${encodeURIComponent(categoryId)}`, { method: 'DELETE' });
  },

  // --- PRODUCTS ---
  async fetchProducts() {
    if (isFirebaseConfigured && db) {
      const snap = await getDocs(collection(db, 'products'));
      if (!snap.empty) {
        return snap.docs.map((d) => normalizeProduct({ id: d.id, ...d.data() }));
      }
      return SEED_PRODUCTS.map(normalizeProduct);
    }
    const localProds = await dbClient.fetchProducts();
    return localProds.map(normalizeProduct);
  },

  async createProduct(productInput) {
    const productId = productInput.productId || `sb-${Date.now().toString().slice(-4)}`;
    const payload = {
      productId,
      name: productInput.name,
      description: productInput.description,
      category: productInput.category,
      categoryName: productInput.categoryName,
      brand: productInput.brand || 'SnapBasket Fresh',
      unit: productInput.unit || '500 g pack',
      price: Number(productInput.price),
      discountPrice: Number(productInput.discountPrice || productInput.price),
      image: productInput.image,
      stock: Number(productInput.stock ?? 0),
      rating: Number(productInput.rating ?? 4.8),
      reviewCount: Number(productInput.reviewCount ?? 1),
      badge: productInput.badge || null,
      isFeatured: Boolean(productInput.isFeatured),
      isBestSeller: Boolean(productInput.isBestSeller),
      isDealOfDay: Boolean(productInput.isDealOfDay),
      isNewArrival: Boolean(productInput.isNewArrival ?? true),
      deliveryTime: '15–20 mins',
      reviews: productInput.reviews || [],
      createdAt: isFirebaseConfigured ? serverTimestamp() : new Date().toISOString(),
    };

    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'products', productId), payload);
      return normalizeProduct({ ...payload, createdAt: new Date().toISOString() });
    }

    const created = await dbClient.createProduct({ ...payload, id: productId });
    return normalizeProduct(created);
  },

  async updateProduct(productId, updates) {
    const cleanUpdates = { ...updates };
    if (cleanUpdates.price !== undefined) cleanUpdates.price = Number(cleanUpdates.price);
    if (cleanUpdates.discountPrice !== undefined)
      cleanUpdates.discountPrice = Number(cleanUpdates.discountPrice);
    if (cleanUpdates.stock !== undefined) cleanUpdates.stock = Number(cleanUpdates.stock);

    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'products', productId), cleanUpdates);
      return normalizeProduct({ productId, ...cleanUpdates });
    }

    await dbClient.updateProduct(productId, cleanUpdates);
    return normalizeProduct({ productId, ...cleanUpdates });
  },

  async deleteProduct(productId) {
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'products', productId));
      return;
    }
    await dbClient.deleteProduct(productId);
  },

  // --- SEED CATALOG TO FIRESTORE ---
  async seedCatalogToFirestore() {
    if (!isFirebaseConfigured || !db) return { categories: 0, products: 0 };
    const batch = writeBatch(db);

    SEED_CATEGORIES.forEach((cat) => {
      const categoryId = cat.id;
      batch.set(doc(db, 'categories', categoryId), {
        categoryId,
        name: cat.name,
        image: cat.image,
        tagline: cat.tagline,
        description: cat.description,
        badge: cat.badge,
        subcategories: cat.subcategories || [],
      });
    });

    SEED_PRODUCTS.forEach((prod) => {
      const norm = normalizeProduct(prod);
      batch.set(doc(db, 'products', norm.productId), {
        productId: norm.productId,
        name: norm.name,
        description: norm.description,
        category: norm.category,
        categoryName: norm.categoryName,
        brand: norm.brand,
        unit: norm.unit,
        price: norm.price,
        discountPrice: norm.discountPrice,
        image: norm.image,
        stock: norm.stock,
        rating: norm.rating,
        reviewCount: norm.reviewCount,
        badge: norm.badge,
        isFeatured: Boolean(norm.isFeatured),
        isBestSeller: Boolean(norm.isBestSeller),
        isDealOfDay: Boolean(norm.isDealOfDay),
        isNewArrival: Boolean(norm.isNewArrival),
        deliveryTime: norm.deliveryTime || '15–20 mins',
        origin: norm.origin || 'India',
        shelfLife: norm.shelfLife || '7 days',
        highlights: norm.highlights || [],
        nutrition: norm.nutrition || {},
        reviews: norm.reviews || [],
        createdAt: serverTimestamp(),
      });
    });

    SEED_COUPONS.forEach((coupon) => {
      batch.set(doc(db, 'coupons', coupon.code), coupon);
    });

    batch.set(doc(db, 'settings', 'store'), SEED_SETTINGS);

    await batch.commit();
    return { categories: SEED_CATEGORIES.length, products: SEED_PRODUCTS.length };
  },

  // --- ORDERS ---
  async fetchOrders(user) {
    if (isFirebaseConfigured && db) {
      if (!user) return [];
      const ordersRef = collection(db, 'orders');
      const q =
        user.role === 'admin' && user.isVerifiedAdmin
          ? query(ordersRef, orderBy('createdAt', 'desc'))
          : query(ordersRef, where('userId', '==', user.uid));

      const snap = await getDocs(q);
      const list = snap.docs.map((d) => normalizeOrder({ id: d.id, ...d.data() }));
      return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    const localOrders = await dbClient.fetchOrders();
    return localOrders.map(normalizeOrder);
  },

  async createOrder(orderInput) {
    const orderId =
      orderInput.orderId ||
      `SB-${Date.now().toString(36).toUpperCase().slice(-4)}${Math.floor(100 + Math.random() * 900)}`;
    const payload = {
      orderId,
      userId: orderInput.userId,
      customerName: orderInput.customerName,
      customerEmail: orderInput.customerEmail,
      customerPhone: orderInput.customerPhone || '',
      products: orderInput.products,
      totalAmount: Number(orderInput.totalAmount),
      deliveryAddress: orderInput.deliveryAddress,
      city: orderInput.city || '',
      state: orderInput.state || '',
      pincode: orderInput.pincode || '',
      deliverySlot: orderInput.deliverySlot || 'Express (15–20 mins)',
      paymentMethod: orderInput.paymentMethod,
      paymentStatus: orderInput.paymentStatus || 'Pending (COD)',
      transactionId: orderInput.transactionId || null,
      orderStatus: 'Confirmed',
      subtotal: Number(orderInput.subtotal ?? orderInput.totalAmount),
      deliveryFee: Number(orderInput.deliveryFee ?? 0),
      discount: Number(orderInput.discount ?? 0),
      createdAt: isFirebaseConfigured ? serverTimestamp() : new Date().toISOString(),
    };

    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'orders', orderId), payload);
      return normalizeOrder({ ...payload, createdAt: new Date().toISOString() });
    }

    const saved = await dbClient.createOrder({ ...payload, id: orderId });
    return normalizeOrder(saved);
  },

  async updateOrderStatus(orderId, orderStatus) {
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'orders', orderId), { orderStatus });
      return;
    }
    await dbClient.updateOrderStatus(orderId, orderStatus);
  },

  // --- CUSTOMERS (Verified Admin Only) ---
  async fetchCustomers(user) {
    if (!user?.isVerifiedAdmin) return [];
    if (isFirebaseConfigured && db) {
      const snap = await getDocs(collection(db, 'users'));
      return snap.docs.map((d) => ({
        uid: d.id,
        accountStatus: 'active',
        ...d.data(),
        createdAt: d.data().createdAt?.toDate?.()?.toISOString?.() || d.data().createdAt || '',
      }));
    }
    try {
      const res = await apiJson('/api/customers');
      return res.customers || SEED_CUSTOMERS;
    } catch {
      return SEED_CUSTOMERS;
    }
  },

  async updateCustomerAccountStatus(uid, accountStatus) {
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'users', uid), { accountStatus });
      return;
    }
    await apiJson(`/api/customers/${encodeURIComponent(uid)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accountStatus }),
    });
  },

  // --- COUPONS ---
  async fetchCoupons() {
    if (isFirebaseConfigured && db) {
      const snap = await getDocs(collection(db, 'coupons'));
      if (!snap.empty) return snap.docs.map((d) => ({ code: d.id, ...d.data() }));
      return SEED_COUPONS;
    }
    try {
      const res = await apiJson('/api/coupons');
      return res.coupons || SEED_COUPONS;
    } catch {
      return SEED_COUPONS;
    }
  },

  async saveCoupon(coupon) {
    const code = coupon.code.trim().toUpperCase();
    const payload = { ...coupon, code };
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'coupons', code), payload);
      return payload;
    }
    const res = await apiJson('/api/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.coupon || payload;
  },

  async deleteCoupon(code) {
    const cleanCode = code.trim().toUpperCase();
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'coupons', cleanCode));
      return;
    }
    await fetch(`/api/coupons/${encodeURIComponent(cleanCode)}`, { method: 'DELETE' });
  },

  // --- STORE SETTINGS ---
  async fetchSettings() {
    if (isFirebaseConfigured && db) {
      const snap = await getDoc(doc(db, 'settings', 'store'));
      return snap.exists() ? snap.data() : SEED_SETTINGS;
    }
    try {
      const res = await apiJson('/api/settings');
      return res.settings || SEED_SETTINGS;
    } catch {
      return SEED_SETTINGS;
    }
  },

  async saveSettings(updates) {
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'settings', 'store'), updates, { merge: true });
      return updates;
    }
    const res = await apiJson('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    return res.settings || updates;
  },

  // --- CART (Private per userId) ---
  async fetchCart(userId) {
    if (!isFirebaseConfigured || !db || !userId) return null;
    const snap = await getDoc(doc(db, 'cart', userId));
    if (!snap.exists()) return [];
    const data = snap.data();
    return (data.products || []).map((item) => ({
      id: item.productId || item.id,
      quantity: Number(item.quantity || 1),
    }));
  },

  async saveCart(userId, cartEntries) {
    if (!isFirebaseConfigured || !db || !userId) return;
    await setDoc(doc(db, 'cart', userId), {
      userId,
      products: cartEntries.map((c) => ({
        productId: c.id,
        quantity: c.quantity,
      })),
      updatedAt: serverTimestamp(),
    });
  },

  // --- WISHLIST (Private per userId) ---
  async fetchWishlist(userId) {
    if (!isFirebaseConfigured || !db || !userId) return null;
    const snap = await getDoc(doc(db, 'wishlist', userId));
    if (!snap.exists()) return [];
    return snap.data().products || [];
  },

  async saveWishlist(userId, productIds) {
    if (!isFirebaseConfigured || !db || !userId) return;
    await setDoc(doc(db, 'wishlist', userId), {
      userId,
      products: productIds,
      updatedAt: serverTimestamp(),
    });
  },
};
