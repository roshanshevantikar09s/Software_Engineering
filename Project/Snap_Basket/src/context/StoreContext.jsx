import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import { firestoreService, getEffectivePrice } from '../services/firestoreService';

const StoreContext = createContext(null);

const readStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export function StoreProvider({ children }) {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [storeSettings, setStoreSettings] = useState({
    storeName: 'SnapBasket',
    supportEmail: 'care@snapbasket.com',
    supportPhone: '+1 (800) 555-7627',
    freeDeliveryThreshold: 499,
    deliveryFee: 39,
    lowStockThreshold: 25,
    expressEta: '15–20 mins',
  });
  const [isCatalogLoading, setIsCatalogLoading] = useState(true);

  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const [cart, setCart] = useState(() =>
    readStorage('sb_cart_inr_v1', [
      { id: 'sb-101', quantity: 1 },
      { id: 'sb-107', quantity: 2 },
    ])
  );
  const [wishlist, setWishlist] = useState(() =>
    readStorage('sb_wishlist_inr_v1', ['sb-109', 'sb-122', 'sb-128'])
  );
  const [deliveryLocation, setDeliveryLocation] = useState(() =>
    readStorage('sb_location_inr_v1', 'Bengaluru, 560038')
  );
  const [promoCode, setPromoCode] = useState(null);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  // 1. Subscribe to Firebase Auth state (verified custom claims / trusted backend)
  useEffect(() => {
    const unsubscribe = authService.subscribeAuth((authUser) => {
      setUser(authUser);
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Load Categories, Products, Coupons & Store Settings
  const refreshCatalog = useCallback(async () => {
    setIsCatalogLoading(true);
    try {
      const [cats, prods, cps, stgs] = await Promise.all([
        firestoreService.fetchCategories(),
        firestoreService.fetchProducts(),
        firestoreService.fetchCoupons(),
        firestoreService.fetchSettings(),
      ]);
      setCategories(cats || []);
      setProducts(prods || []);
      setCoupons(cps || []);
      if (stgs) setStoreSettings(stgs);
    } finally {
      setIsCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  // 3. Sync user-specific Orders, Cart, Wishlist & Admin Customers
  useEffect(() => {
    let active = true;
    async function syncUserCollections() {
      const [loadedOrders, loadedCustomers] = await Promise.all([
        firestoreService.fetchOrders(user),
        user?.isVerifiedAdmin ? firestoreService.fetchCustomers(user) : Promise.resolve([]),
      ]);
      if (!active) return;
      setOrders(loadedOrders || []);
      setCustomers(loadedCustomers || []);

      if (user?.uid && firestoreService.isConfigured) {
        try {
          const [remoteCart, remoteWishlist] = await Promise.all([
            firestoreService.fetchCart(user.uid),
            firestoreService.fetchWishlist(user.uid),
          ]);
          if (!active) return;

          if (remoteCart && remoteCart.length > 0) {
            const mergedMap = new Map();
            remoteCart.forEach((item) => mergedMap.set(item.id, item.quantity));
            cart.forEach((item) => {
              const existingQty = mergedMap.get(item.id) || 0;
              mergedMap.set(item.id, Math.max(existingQty, item.quantity));
            });
            const mergedCart = Array.from(mergedMap.entries()).map(([id, quantity]) => ({
              id,
              quantity,
            }));
            setCart(mergedCart);
            await firestoreService.saveCart(user.uid, mergedCart);
          } else if (cart.length > 0) {
            await firestoreService.saveCart(user.uid, cart);
          }

          if (remoteWishlist && remoteWishlist.length > 0) {
            setWishlist(remoteWishlist);
          } else if (wishlist.length > 0) {
            await firestoreService.saveWishlist(user.uid, wishlist);
          }
        } catch {
          // Keep local cache if offline
        }
      }
    }
    syncUserCollections();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, user?.role, user?.isVerifiedAdmin]);

  useEffect(() => {
    localStorage.setItem('sb_cart_inr_v1', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('sb_wishlist_inr_v1', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('sb_location_inr_v1', JSON.stringify(deliveryLocation));
  }, [deliveryLocation]);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const cartItems = cart
    .map((entry) => {
      const product = products.find((p) => p.id === entry.id || p.productId === entry.id);
      if (!product) return null;
      const effectivePrice = getEffectivePrice(product);
      return {
        ...product,
        effectivePrice,
        quantity: entry.quantity,
      };
    })
    .filter(Boolean);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cartItems.reduce(
    (sum, item) => sum + item.effectivePrice * item.quantity,
    0
  );
  const cartSavings = cartItems.reduce(
    (sum, item) => sum + Math.max(0, item.price - item.effectivePrice) * item.quantity,
    0
  );

  const persistCartRemote = useCallback(
    (nextCart) => {
      if (user?.uid && firestoreService.isConfigured) {
        firestoreService.saveCart(user.uid, nextCart).catch(() => {});
      }
    },
    [user?.uid]
  );

  const persistWishlistRemote = useCallback(
    (nextWishlist) => {
      if (user?.uid && firestoreService.isConfigured) {
        firestoreService.saveWishlist(user.uid, nextWishlist).catch(() => {});
      }
    },
    [user?.uid]
  );

  const addToCart = useCallback(
    (product, qty = 1) => {
      const pid = product.productId || product.id;
      setCart((prev) => {
        const existing = prev.find((item) => item.id === pid);
        const nextCart = existing
          ? prev.map((item) =>
              item.id === pid
                ? { ...item, quantity: Math.min(product.stock || 99, item.quantity + qty) }
                : item
            )
          : [...prev, { id: pid, quantity: qty }];
        persistCartRemote(nextCart);
        return nextCart;
      });
      addToast(`Added "${product.name}" to your cart`);
    },
    [addToast, persistCartRemote]
  );

  const updateCartQuantity = useCallback(
    (productId, newQty) => {
      setCart((prev) => {
        const nextCart =
          newQty <= 0
            ? prev.filter((item) => item.id !== productId)
            : prev.map((item) => (item.id === productId ? { ...item, quantity: newQty } : item));
        persistCartRemote(nextCart);
        return nextCart;
      });
    },
    [persistCartRemote]
  );

  const removeFromCart = useCallback(
    (productId) => {
      const target = products.find((p) => p.id === productId);
      setCart((prev) => {
        const nextCart = prev.filter((item) => item.id !== productId);
        persistCartRemote(nextCart);
        return nextCart;
      });
      if (target) {
        addToast(`Removed "${target.name}" from cart`, 'info');
      }
    },
    [products, addToast, persistCartRemote]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setPromoCode(null);
    persistCartRemote([]);
  }, [persistCartRemote]);

  const toggleWishlist = useCallback(
    (productId) => {
      const product = products.find((p) => p.id === productId);
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        const nextWishlist = exists
          ? prev.filter((id) => id !== productId)
          : [...prev, productId];
        persistWishlistRemote(nextWishlist);
        if (product) {
          addToast(
            exists
              ? `Removed "${product.name}" from wishlist`
              : `Saved "${product.name}" to wishlist`,
            exists ? 'info' : 'success'
          );
        }
        return nextWishlist;
      });
    },
    [products, addToast, persistWishlistRemote]
  );

  const isInWishlist = useCallback((productId) => wishlist.includes(productId), [wishlist]);

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));

  const applyPromoCode = useCallback(
    (rawCode) => {
      const normalized = (rawCode || '').trim().toUpperCase();
      const promo = coupons.find((c) => c.code === normalized && c.active !== false);
      if (!promo) {
        addToast('Invalid or inactive coupon code.', 'error');
        return false;
      }
      if (cartSubtotal < (promo.minSubtotal || 0)) {
        addToast(`Minimum order of ₹${promo.minSubtotal} required for ${promo.code}`, 'error');
        return false;
      }
      setPromoCode(promo);
      addToast(`Coupon ${promo.code} applied (${promo.label})`);
      return true;
    },
    [coupons, cartSubtotal, addToast]
  );

  const removePromoCode = useCallback(() => {
    setPromoCode(null);
  }, []);

  const freeDeliveryThreshold = Number(storeSettings.freeDeliveryThreshold ?? 499);
  const configuredFee = Number(storeSettings.deliveryFee ?? 39);
  const baseDeliveryFee =
    cartSubtotal === 0 || cartSubtotal >= freeDeliveryThreshold ? 0 : configuredFee;
  const deliveryFee = promoCode?.type === 'shipping' ? 0 : baseDeliveryFee;
  const promoDiscount = promoCode
    ? promoCode.type === 'percent'
      ? Math.round(cartSubtotal * (promoCode.value / 100))
      : promoCode.type === 'fixed'
      ? Math.min(cartSubtotal, promoCode.value)
      : 0
    : 0;
  const cartTotal = Math.max(0, Math.round(cartSubtotal - promoDiscount + deliveryFee));

  // Auth Actions
  const loginWithEmail = useCallback(
    async ({ email, password, remember = true }) => {
      const profile = await authService.loginWithEmail({ email, password, remember });
      setUser(profile);
      addToast(`Welcome back, ${profile.name}!`);
      return profile;
    },
    [addToast]
  );

  const loginWithGoogle = useCallback(
    async (remember = true) => {
      const profile = await authService.loginWithGoogle(remember);
      setUser(profile);
      addToast(`Signed in with Google as ${profile.name}!`);
      return profile;
    },
    [addToast]
  );

  const registerWithEmail = useCallback(
    async ({ name, email, phone, password }) => {
      const profile = await authService.registerWithEmail({ name, email, phone, password });
      setUser(profile);
      addToast(`Account created! Welcome to SnapBasket, ${profile.name}`);
      return profile;
    },
    [addToast]
  );

  const resetPassword = useCallback(
    async (email) => {
      await authService.resetPassword(email);
      addToast(`Password reset instructions sent to ${email}`);
    },
    [addToast]
  );

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
    addToast('Signed out successfully', 'info');
  }, [addToast]);

  const updateProfile = useCallback(
    async (updates) => {
      const safeUpdates = await authService.updateUserProfile(user?.uid, updates);
      setUser((prev) => {
        const next = prev ? { ...prev, ...safeUpdates } : prev;
        if (next && !authService.isFirebaseConfigured) {
          localStorage.setItem('sb_user_v1', JSON.stringify(next));
        }
        return next;
      });
      addToast('Profile details updated');
    },
    [user?.uid, addToast]
  );

  // Order Actions
  const placeOrder = useCallback(
    async (orderInput) => {
      const savedOrder = await firestoreService.createOrder({
        userId: user?.uid || 'guest',
        customerName: orderInput.customerName || user?.name || 'Guest Customer',
        customerEmail: orderInput.customerEmail || user?.email || 'guest@snapbasket.com',
        customerPhone: orderInput.customerPhone || user?.phone || '',
        deliveryAddress: orderInput.address,
        city: orderInput.city || '',
        state: orderInput.state || '',
        pincode: orderInput.pincode || '',
        deliverySlot: orderInput.deliverySlot || 'Express (15–20 mins)',
        paymentMethod: orderInput.paymentMethod || 'Cash on Delivery',
        paymentStatus: orderInput.paymentStatus || 'Pending (COD)',
        transactionId: orderInput.transactionId || null,
        subtotal: cartSubtotal,
        deliveryFee,
        discount: promoDiscount,
        totalAmount: cartTotal,
        products: cartItems.map((item) => ({
          productId: item.productId || item.id,
          id: item.id,
          name: item.name,
          unit: item.unit,
          price: item.effectivePrice,
          quantity: item.quantity,
          image: item.image,
        })),
      });
      setOrders((prev) => [savedOrder, ...prev]);
      clearCart();
      addToast(`Order #${savedOrder.orderId} confirmed! Fresh groceries are on the way.`);
      return savedOrder;
    },
    [user, cartSubtotal, deliveryFee, promoDiscount, cartTotal, cartItems, clearCart, addToast]
  );

  const updateOrderStatus = useCallback(
    async (orderId, orderStatus) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: orderStatus, orderStatus } : o))
      );
      await firestoreService.updateOrderStatus(orderId, orderStatus);
      addToast(`Order #${orderId} updated to "${orderStatus}"`);
    },
    [addToast]
  );

  // Admin Product CRUD
  const addProduct = useCallback(
    async (productData) => {
      const created = await firestoreService.createProduct(productData);
      setProducts((prev) => [created, ...prev]);
      addToast(`Added "${created.name}" to catalog`);
      return created;
    },
    [addToast]
  );

  const updateProduct = useCallback(
    async (id, updates) => {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                ...updates,
                sellingPrice: updates.discountPrice ?? p.sellingPrice,
              }
            : p
        )
      );
      await firestoreService.updateProduct(id, updates);
      addToast('Product updated');
    },
    [addToast]
  );

  const deleteProduct = useCallback(
    async (id) => {
      const target = products.find((p) => p.id === id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setCart((prev) => {
        const nextCart = prev.filter((c) => c.id !== id);
        persistCartRemote(nextCart);
        return nextCart;
      });
      setWishlist((prev) => {
        const nextW = prev.filter((w) => w !== id);
        persistWishlistRemote(nextW);
        return nextW;
      });
      await firestoreService.deleteProduct(id);
      if (target) addToast(`Deleted "${target.name}" from catalog`, 'info');
    },
    [products, addToast, persistCartRemote, persistWishlistRemote]
  );

  // Admin Category CRUD
  const addCategory = useCallback(
    async (catData) => {
      const created = await firestoreService.createCategory(catData);
      setCategories((prev) => [...prev, created]);
      addToast(`Category "${created.name}" added`);
      return created;
    },
    [addToast]
  );

  const updateCategory = useCallback(
    async (categoryId, updates) => {
      setCategories((prev) =>
        prev.map((c) => (c.id === categoryId ? { ...c, ...updates } : c))
      );
      await firestoreService.updateCategory(categoryId, updates);
      addToast('Category updated');
    },
    [addToast]
  );

  const deleteCategory = useCallback(
    async (categoryId) => {
      setCategories((prev) => prev.filter((c) => c.id !== categoryId));
      await firestoreService.deleteCategory(categoryId);
      addToast('Category deleted', 'info');
    },
    [addToast]
  );

  // Admin Customer Account Management
  const updateCustomerAccountStatus = useCallback(
    async (uid, accountStatus) => {
      setCustomers((prev) =>
        prev.map((c) => (c.uid === uid ? { ...c, accountStatus } : c))
      );
      await firestoreService.updateCustomerAccountStatus(uid, accountStatus);
      addToast(`Customer account marked as "${accountStatus}"`);
    },
    [addToast]
  );

  // Admin Coupon CRUD
  const saveCoupon = useCallback(
    async (couponData) => {
      const saved = await firestoreService.saveCoupon(couponData);
      setCoupons((prev) => {
        const exists = prev.some((c) => c.code === saved.code);
        return exists
          ? prev.map((c) => (c.code === saved.code ? saved : c))
          : [...prev, saved];
      });
      addToast(`Coupon ${saved.code} saved`);
      return saved;
    },
    [addToast]
  );

  const deleteCoupon = useCallback(
    async (code) => {
      setCoupons((prev) => prev.filter((c) => c.code !== code));
      await firestoreService.deleteCoupon(code);
      addToast(`Coupon ${code} removed`, 'info');
    },
    [addToast]
  );

  // Admin Store Settings
  const saveStoreSettings = useCallback(
    async (updates) => {
      const saved = await firestoreService.saveSettings(updates);
      setStoreSettings(saved);
      addToast('Store settings saved');
      return saved;
    },
    [addToast]
  );

  const seedFirestoreCatalog = useCallback(async () => {
    const res = await firestoreService.seedCatalogToFirestore();
    await refreshCatalog();
    addToast(`Synced ${res.categories} categories & ${res.products} products to Cloud Firestore`);
    return res;
  }, [refreshCatalog, addToast]);

  return (
    <StoreContext.Provider
      value={{
        categories,
        products,
        customers,
        coupons,
        storeSettings,
        isCatalogLoading,
        cartItems,
        cartCount,
        cartSubtotal,
        cartSavings,
        deliveryFee,
        freeDeliveryThreshold,
        promoCode,
        promoDiscount,
        cartTotal,
        wishlist,
        wishlistProducts,
        user,
        isAuthLoading,
        orders,
        deliveryLocation,
        setDeliveryLocation,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        toasts,
        addToast,
        removeToast,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isInWishlist,
        applyPromoCode,
        removePromoCode,
        loginWithEmail,
        loginWithGoogle,
        registerWithEmail,
        resetPassword,
        logout,
        updateProfile,
        placeOrder,
        updateOrderStatus,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        updateCategory,
        deleteCategory,
        updateCustomerAccountStatus,
        saveCoupon,
        deleteCoupon,
        saveStoreSettings,
        seedFirestoreCatalog,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
