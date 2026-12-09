# SnapBasket — Online Food & Grocery E-Commerce Platform

SnapBasket is a production-ready, responsive grocery e-commerce platform built with **React**, **Vite**, **Tailwind CSS**, and **Firebase** (**Authentication**, **Cloud Firestore**, **Firebase Storage**, and **Hosting**).

---

## Features

- **Modern Storefront UI**: Clean green, white, and light-sage design (`#F8FAF7`) with custom SVG SnapBasket branding, responsive navigation, live search suggestions, and a slide-over cart drawer.
- **15 Grocery Categories & 45 Indian Grocery Products (`₹`)**: Fruits, Vegetables, Dairy Products, Snacks, Cold Drinks, Juices, Bakery Products, Chocolates, Biscuits, Rice and Grains, Spices and Masalas, Instant Food, Frozen Food, Dry Fruits, and Breakfast Items.
- **Filtering, Sorting & Pagination**: Search, 15-category filtering, `₹` price range slider, rating filters, sorting (`Featured`, `Price: Low to High`, `Price: High to Low`, `Highest Rated`, `Biggest Discount`), and pagination.
- **Firebase Authentication & RBAC**:
  - Email/Password login, Google Sign-In, Forgot Password reset, Show/Hide password, Remember Me session persistence, and form validation.
  - Registration saves user profile in Firestore `users/{uid}` with default `role: "user"`.
  - Role-based access control blocking normal users from `/admin`. Admin privileges require Firebase Auth Custom Claims (`admin: true` / `role: 'admin'`) or trusted backend verification.
- **Cart, Coupons & Test-Mode Checkout**:
  - Add/remove/update quantities, automatic subtotal, delivery charges (`₹39`, free over `₹499`), coupon codes (`FRESH20`, `SNAP100`, `FREEDEL`), and private Firestore `cart/{userId}` sync across logins.
  - Checkout with full Indian address (City, State, 6-digit Pincode), **Cash on Delivery**, and **Online Payment (Test Mode)** gateway modal, generating unique order IDs and live tracking in `/orders`.
- **11-Section Admin Dashboard**:
  - Total Sales, Total Orders, Total Products, Total Customers, Low Stock Products, Recent Orders, and interactive Sales Analytics Chart.
  - Add/Edit/Delete products with **Firebase Storage** image uploads, Manage Categories, Manage Orders (`Pending`, `Confirmed`, `Shipped`, `Delivered`, `Cancelled`), Manage Customers, Manage Inventory, Manage Coupons, Reviews moderation, and Store Settings.

---

## Project Structure

```text
├── firebase.json            # Firebase Hosting, Firestore & Storage rules config
├── firestore.rules          # Cloud Firestore role-based security rules
├── storage.rules            # Firebase Storage upload & read security rules
├── vercel.json              # Vercel SPA rewrite configuration
├── .env.example             # Firebase environment variables template
├── scripts/
│   └── setAdminClaim.mjs    # Firebase Admin SDK script to assign admin custom claims
├── server/
│   ├── seedData.js          # 15 categories, 45 Indian grocery products, orders, coupons
│   └── apiMiddleware.js     # Local dev API middleware & fallback DB
└── src/
    ├── config/firebase.js   # Reusable Firebase Auth, Firestore & Storage initialization
    ├── context/StoreContext.jsx
    ├── services/
    │   ├── authService.js
    │   ├── firestoreService.js
    │   ├── storageService.js
    │   └── db.js
    ├── components/
    │   ├── admin/           # SalesAnalyticsChart, AdminProductForm, Operations panels
    │   ├── auth/            # ProtectedRoute guard
    │   ├── checkout/        # Test-mode PaymentGatewayModal
    │   ├── common/          # Logo, ProductCard, ProductImage, Pagination, ToastContainer
    │   └── layout/          # Navbar, CartDrawer, Footer
    └── pages/               # Home, Shop, AllProducts, Categories, ProductDetails, Cart,
                             # Checkout, OrderConfirmation, Login, Register, UserDashboard,
                             # MyOrders, Wishlist, ContactUs, AboutUs, AdminDashboard
```

---

## 1. Local Installation

```bash
# Install dependencies
npm install

# Run development server (http://localhost:5173)
npm run dev

# Build production bundle
npm run build
```

---

## 2. Firebase Configuration

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** → Sign-in methods: **Email/Password** and **Google**.
3. Create a **Cloud Firestore** database.
4. Enable **Firebase Storage**.
5. Register a Web App in Project Settings and copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Fill in your credentials in `.env`:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

> **Security Note:** Never commit `.env` or service account keys. `.gitignore` excludes `.env*` automatically.

### Deploy Firestore & Storage Security Rules

```bash
npm install -g firebase-tools
firebase login
firebase init   # Select existing project, keep firestore.rules, storage.rules, and dist
firebase deploy --only firestore:rules,storage
```

### Grant Verified Admin Privileges (Custom Claims)

Admin access is verified via **Firebase Custom Claims** (`admin: true`, `role: 'admin'`). Normal users cannot become admins by editing their Firestore profile.

1. Download a Service Account key JSON from Firebase Console → Project Settings → Service Accounts (keep it **outside** the repository).
2. Run the trusted backend script:

```bash
npm install firebase-admin --no-save
GOOGLE_APPLICATION_CREDENTIALS=/path/to/serviceAccountKey.json node scripts/setAdminClaim.mjs admin@yourdomain.com
```

3. Sign out and sign back in with that account, then click **Seed 15 Categories & 45 Products to Firestore** inside **Admin Dashboard → Settings**.

---

## 3. Deployment

### Option A: Deploy to Firebase Hosting

```bash
npm run build
firebase deploy --only hosting
```

### Option B: Deploy to Vercel

1. Push the repository to GitHub/GitLab/Bitbucket.
2. Import the project in [Vercel](https://vercel.com/).
3. Add all `VITE_FIREBASE_*` variables from `.env.example` in **Project Settings → Environment Variables**.
4. Deploy — `vercel.json` is pre-configured with SPA rewrites so all routes resolve cleanly.
