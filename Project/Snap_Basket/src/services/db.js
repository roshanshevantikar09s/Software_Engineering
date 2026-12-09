import { SEED_CATEGORIES, SEED_PRODUCTS, SEED_ORDERS } from '../../server/seedData';

const DB_NAME = 'SnapBasketDatabase';
const DB_VERSION = 1;

function openIndexedDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('products')) {
        db.createObjectStore('products', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('categories')) {
        db.createObjectStore('categories', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('orders')) {
        db.createObjectStore('orders', { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGetAll(storeName, seedFallback) {
  try {
    const db = await openIndexedDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const getAllReq = store.getAll();
      getAllReq.onsuccess = () => {
        if (getAllReq.result && getAllReq.result.length > 0) {
          resolve(getAllReq.result);
        } else {
          seedFallback.forEach((item) => store.put(item));
          resolve(seedFallback);
        }
      };
      getAllReq.onerror = () => reject(getAllReq.error);
    });
  } catch {
    return seedFallback;
  }
}

export const dbClient = {
  async fetchCategories() {
    try {
      const res = await fetch('/api/categories');
      if (res.ok) {
        const data = await res.json();
        return data.categories;
      }
    } catch {
      // Fallback to IndexedDB when running purely static
    }
    return idbGetAll('categories', SEED_CATEGORIES);
  },

  async fetchProducts() {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = await res.json();
        return data.products;
      }
    } catch {
      // Fallback to IndexedDB when running purely static
    }
    return idbGetAll('products', SEED_PRODUCTS);
  },

  async fetchOrders() {
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        return data.orders;
      }
    } catch {
      // Fallback to IndexedDB
    }
    return idbGetAll('orders', SEED_ORDERS);
  },

  async createProduct(productData) {
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData),
      });
      if (res.ok) {
        const data = await res.json();
        return data.product;
      }
    } catch {
      // Fallback local object
    }
    return { ...productData, id: `sb-${Date.now().toString().slice(-4)}` };
  },

  async updateProduct(id, updates) {
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const data = await res.json();
        return data.product;
      }
    } catch {
      // Fallback
    }
    return null;
  },

  async deleteProduct(id) {
    try {
      await fetch(`/api/products/${encodeURIComponent(id)}`, { method: 'DELETE' });
    } catch {
      // Fallback
    }
  },

  async createOrder(orderData) {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });
      if (res.ok) {
        const data = await res.json();
        return data.order;
      }
    } catch {
      // Fallback
    }
    return orderData;
  },

  async updateOrderStatus(id, status) {
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const data = await res.json();
        return data.order;
      }
    } catch {
      // Fallback
    }
    return null;
  },
};
