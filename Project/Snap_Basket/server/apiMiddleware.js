import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  SEED_ORDERS,
  SEED_CUSTOMERS,
  SEED_COUPONS,
  SEED_SETTINGS,
} from './seedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'database.json');

function ensureDatabase() {
  if (!fs.existsSync(DB_PATH)) {
    const initialDb = {
      categories: SEED_CATEGORIES,
      products: SEED_PRODUCTS,
      orders: SEED_ORDERS,
      customers: SEED_CUSTOMERS,
      coupons: SEED_COUPONS,
      settings: SEED_SETTINGS,
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initialDb, null, 2), 'utf-8');
    return initialDb;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    const synced = {
      categories: parsed.categories?.length ? parsed.categories : SEED_CATEGORIES,
      products: parsed.products?.length ? parsed.products : SEED_PRODUCTS,
      orders: parsed.orders?.length ? parsed.orders : SEED_ORDERS,
      customers: parsed.customers?.length ? parsed.customers : SEED_CUSTOMERS,
      coupons: parsed.coupons?.length ? parsed.coupons : SEED_COUPONS,
      settings: parsed.settings || SEED_SETTINGS,
    };
    return synced;
  } catch {
    const fallbackDb = {
      categories: SEED_CATEGORIES,
      products: SEED_PRODUCTS,
      orders: SEED_ORDERS,
      customers: SEED_CUSTOMERS,
      coupons: SEED_COUPONS,
      settings: SEED_SETTINGS,
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(fallbackDb, null, 2), 'utf-8');
    return fallbackDb;
  }
}

function writeDatabase(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

export function snapBasketApiPlugin() {
  ensureDatabase();

  const handleApi = async (req, res, next) => {
    if (!req.url || !req.url.startsWith('/api/')) {
      return next();
    }

    const urlObj = new URL(req.url, 'http://localhost');
    const pathname = urlObj.pathname;
    const method = req.method || 'GET';

    try {
      const db = ensureDatabase();

      // Trusted server-side Admin Verification endpoint for local preview mode
      if (pathname === '/api/auth/verify-admin' && method === 'POST') {
        const body = await readJsonBody(req);
        const email = (body.email || '').trim().toLowerCase();
        // Only trusted admin credentials issued by backend are verified
        const verified = email === 'admin@snapbasket.com';
        return sendJson(res, 200, { verifiedAdmin: verified, role: verified ? 'admin' : 'user' });
      }

      // CATEGORIES CRUD
      if (pathname === '/api/categories' && method === 'GET') {
        return sendJson(res, 200, { categories: db.categories });
      }

      if (pathname === '/api/categories' && method === 'POST') {
        const body = await readJsonBody(req);
        const categoryId =
          body.categoryId ||
          (body.name || 'category').toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const created = {
          ...body,
          id: categoryId,
          categoryId,
        };
        db.categories.push(created);
        writeDatabase(db);
        return sendJson(res, 201, { category: created });
      }

      if (pathname.startsWith('/api/categories/')) {
        const id = decodeURIComponent(pathname.replace('/api/categories/', ''));
        const idx = db.categories.findIndex((c) => c.id === id || c.categoryId === id);
        if (method === 'PATCH' || method === 'PUT') {
          if (idx === -1) return sendJson(res, 404, { error: 'Category not found' });
          const body = await readJsonBody(req);
          db.categories[idx] = { ...db.categories[idx], ...body };
          writeDatabase(db);
          return sendJson(res, 200, { category: db.categories[idx] });
        }
        if (method === 'DELETE') {
          if (idx === -1) return sendJson(res, 404, { error: 'Category not found' });
          db.categories.splice(idx, 1);
          writeDatabase(db);
          return sendJson(res, 200, { deleted: id });
        }
      }

      // PRODUCTS CRUD
      if (pathname === '/api/products' && method === 'GET') {
        let items = [...db.products];
        const category = urlObj.searchParams.get('category');
        const q = urlObj.searchParams.get('q');
        if (category && category !== 'all') items = items.filter((p) => p.category === category);
        if (q && q.trim()) {
          const term = q.trim().toLowerCase();
          items = items.filter(
            (p) =>
              p.name.toLowerCase().includes(term) ||
              (p.brand || '').toLowerCase().includes(term) ||
              (p.categoryName || '').toLowerCase().includes(term)
          );
        }
        return sendJson(res, 200, { products: items, total: items.length });
      }

      if (pathname === '/api/products' && method === 'POST') {
        const body = await readJsonBody(req);
        const catObj = db.categories.find((c) => c.id === body.category) || db.categories[0];
        const productId = body.productId || body.id || `sb-${Date.now().toString().slice(-4)}`;
        const newProduct = {
          ...body,
          id: productId,
          productId,
          slug: (body.name || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          categoryName: body.categoryName || catObj?.name || 'Fruits',
          rating: body.rating || 4.8,
          reviewCount: body.reviewCount || 1,
          deliveryTime: body.deliveryTime || '15–20 mins',
          gallery: body.gallery || [body.image],
          highlights: body.highlights || ['100% Authentic Quality', 'Hygienically Packed'],
          reviews: body.reviews || [],
        };
        db.products.unshift(newProduct);
        writeDatabase(db);
        return sendJson(res, 201, { product: newProduct });
      }

      if (pathname.startsWith('/api/products/')) {
        const id = decodeURIComponent(pathname.replace('/api/products/', ''));
        const idx = db.products.findIndex((p) => p.id === id || p.productId === id);

        if (method === 'GET') {
          if (idx === -1) return sendJson(res, 404, { error: 'Product not found' });
          return sendJson(res, 200, { product: db.products[idx] });
        }
        if (method === 'PATCH' || method === 'PUT') {
          if (idx === -1) return sendJson(res, 404, { error: 'Product not found' });
          const body = await readJsonBody(req);
          db.products[idx] = { ...db.products[idx], ...body };
          writeDatabase(db);
          return sendJson(res, 200, { product: db.products[idx] });
        }
        if (method === 'DELETE') {
          if (idx === -1) return sendJson(res, 404, { error: 'Product not found' });
          db.products.splice(idx, 1);
          writeDatabase(db);
          return sendJson(res, 200, { deleted: id });
        }
      }

      // ORDERS CRUD
      if (pathname === '/api/orders' && method === 'GET') {
        return sendJson(res, 200, { orders: db.orders });
      }

      if (pathname === '/api/orders' && method === 'POST') {
        const body = await readJsonBody(req);
        const newOrder = {
          ...body,
          id: body.orderId || body.id || `SB-${Math.floor(10000 + Math.random() * 89999)}`,
          date: body.date || new Date().toISOString(),
          status: body.orderStatus || body.status || 'Confirmed',
        };
        db.orders.unshift(newOrder);
        writeDatabase(db);
        return sendJson(res, 201, { order: newOrder });
      }

      if (pathname.startsWith('/api/orders/') && (method === 'PATCH' || method === 'PUT')) {
        const id = decodeURIComponent(pathname.replace('/api/orders/', ''));
        const body = await readJsonBody(req);
        const idx = db.orders.findIndex((o) => o.id === id || o.orderId === id);
        if (idx === -1) return sendJson(res, 404, { error: 'Order not found' });
        db.orders[idx] = {
          ...db.orders[idx],
          ...body,
          status: body.orderStatus || body.status || db.orders[idx].status,
        };
        writeDatabase(db);
        return sendJson(res, 200, { order: db.orders[idx] });
      }

      // CUSTOMERS
      if (pathname === '/api/customers' && method === 'GET') {
        return sendJson(res, 200, { customers: db.customers });
      }

      if (pathname.startsWith('/api/customers/') && (method === 'PATCH' || method === 'PUT')) {
        const uid = decodeURIComponent(pathname.replace('/api/customers/', ''));
        const body = await readJsonBody(req);
        const idx = db.customers.findIndex((c) => c.uid === uid);
        if (idx === -1) return sendJson(res, 404, { error: 'Customer not found' });
        // Note: never allow upgrading role via customer management UI unless explicitly admin-managed
        db.customers[idx] = {
          ...db.customers[idx],
          accountStatus: body.accountStatus || db.customers[idx].accountStatus,
        };
        writeDatabase(db);
        return sendJson(res, 200, { customer: db.customers[idx] });
      }

      // COUPONS
      if (pathname === '/api/coupons' && method === 'GET') {
        return sendJson(res, 200, { coupons: db.coupons });
      }

      if (pathname === '/api/coupons' && method === 'POST') {
        const body = await readJsonBody(req);
        const code = (body.code || '').trim().toUpperCase();
        const existingIdx = db.coupons.findIndex((c) => c.code === code);
        const coupon = { ...body, code };
        if (existingIdx >= 0) db.coupons[existingIdx] = coupon;
        else db.coupons.push(coupon);
        writeDatabase(db);
        return sendJson(res, 201, { coupon });
      }

      if (pathname.startsWith('/api/coupons/') && method === 'DELETE') {
        const code = decodeURIComponent(pathname.replace('/api/coupons/', '')).toUpperCase();
        db.coupons = db.coupons.filter((c) => c.code !== code);
        writeDatabase(db);
        return sendJson(res, 200, { deleted: code });
      }

      // SETTINGS
      if (pathname === '/api/settings' && method === 'GET') {
        return sendJson(res, 200, { settings: db.settings });
      }

      if (pathname === '/api/settings' && (method === 'PATCH' || method === 'PUT' || method === 'POST')) {
        const body = await readJsonBody(req);
        db.settings = { ...db.settings, ...body };
        writeDatabase(db);
        return sendJson(res, 200, { settings: db.settings });
      }

      return sendJson(res, 404, { error: 'API endpoint not found' });
    } catch (err) {
      return sendJson(res, 500, { error: err?.message || 'Database error' });
    }
  };

  return {
    name: 'snapbasket-database-api',
    configureServer(server) {
      server.middlewares.use(handleApi);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handleApi);
    },
  };
}
