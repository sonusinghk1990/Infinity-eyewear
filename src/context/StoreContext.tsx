import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  CATEGORY_DETAILS,
  COMPANY_INFO,
  HERO_SLIDES,
  INITIAL_REVIEWS,
  PRODUCTS,
} from '../data/products';
import {
  BannerItem,
  CartItem,
  CategoryItem,
  ContactSubmission,
  EyewearCategory,
  FrameColor,
  OrderRecord,
  PageView,
  PaymentMethod,
  Product,
  Review,
  StoreSettings,
} from '../types/eyewear';

interface StoreContextValue {
  currentPage: PageView;
  selectedProductId: string;
  shopCategoryFilter: EyewearCategory | 'All';
  isStoreLoading: boolean;
  products: Product[];
  banners: BannerItem[];
  categories: CategoryItem[];
  settings: StoreSettings;
  cart: CartItem[];
  cartCount: number;
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  reviews: Review[];
  orders: OrderRecord[];
  lastOrder: OrderRecord | null;
  toastMessage: string | null;
  refreshStorefront: () => Promise<void>;
  navigateTo: (
    page: PageView,
    options?: { productId?: string; category?: EyewearCategory | 'All' }
  ) => void;
  navigateByUrl: (url: string) => void;
  addToCart: (product: Product, color?: FrameColor, quantity?: number) => void;
  updateQuantity: (index: number, delta: number) => void;
  removeFromCart: (index: number) => void;
  clearCart: () => void;
  addReview: (review: Omit<Review, 'id' | 'date' | 'verifiedPurchase'>) => Promise<void>;
  placeOrder: (customer: {
    customerName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    postalCode: string;
    paymentMethod: PaymentMethod;
    paymentScreenshot?: string;
  }) => Promise<OrderRecord>;
  uploadPaymentScreenshot: (file: File) => Promise<string>;
  submitContactForm: (data: Omit<ContactSubmission, 'id' | 'createdAt'>) => Promise<boolean>;
  dismissToast: () => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_SESSION_KEY = 'infinity_eyewear_cart_session_v1';
const VISITOR_TOKEN_KEY = 'infinity_eyewear_visitor_token_v1';
const FALLBACK_CART_KEY = 'infinity_eyewear_cart_v2';

function getOrCreateToken(storageKey: string, prefix: string): string {
  try {
    const existing = localStorage.getItem(storageKey);
    if (existing && /^[a-zA-Z0-9_-]{8,80}$/.test(existing)) {
      return existing;
    }
    const generated = `${prefix}_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
    localStorage.setItem(storageKey, generated);
    return generated;
  } catch {
    return `${prefix}_session_fallback`;
  }
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

const DEFAULT_BANNERS: BannerItem[] = HERO_SLIDES.map((s, idx) => ({
  id: idx + 1,
  title: s.headline,
  description: s.subheadline,
  kicker: s.kicker,
  buttonText: s.ctaLabel,
  buttonLink: s.targetCategory === 'All' ? '/shop' : `/shop?category=${encodeURIComponent(s.targetCategory)}`,
  imageUrl: s.image,
  imageAlt: s.imageAlt,
  layout: s.layout,
  sortOrder: idx + 1,
  isActive: true,
}));

const DEFAULT_CATEGORIES: CategoryItem[] = CATEGORY_DETAILS.map((c, idx) => ({
  id: idx + 1,
  name: c.name,
  slug: c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  subtitle: c.subtitle,
  frameCountLabel: c.frameCountLabel,
  imageUrl: c.image,
  sortOrder: idx + 1,
  isActive: true,
}));

const DEFAULT_SETTINGS: StoreSettings = {
  storeName: COMPANY_INFO.companyName,
  scannerEnabled: true,
  scannerQrImage: '',
  upiEnabled: true,
  codEnabled: true,
  upiId: COMPANY_INFO.upiId,
  upiMerchantName: COMPANY_INFO.upiMerchantName,
  freeShippingThreshold: COMPANY_INFO.freeShippingThreshold,
  standardShippingFee: COMPANY_INFO.standardShippingFee,
  phone: COMPANY_INFO.phone,
  email: COMPANY_INFO.email,
  address: COMPANY_INFO.address,
};

function parseRouteFromLocation(): {
  page: PageView;
  productId?: string;
  category?: EyewearCategory | 'All';
} {
  if (typeof window === 'undefined') return { page: 'home' };
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(window.location.search);

  if (pathname === '/admin/login') return { page: 'admin-login' };
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return { page: 'admin' };
  if (pathname === '/shop') {
    const cat = params.get('category');
    return { page: 'shop', category: cat ?? 'All' };
  }
  if (pathname === '/categories') return { page: 'categories' };
  if (pathname.startsWith('/product/')) {
    const pid = decodeURIComponent(pathname.slice('/product/'.length));
    return { page: 'product', productId: pid };
  }
  if (pathname === '/cart') return { page: 'cart' };
  if (pathname === '/checkout') return { page: 'checkout' };
  if (pathname === '/account') return { page: 'account' };
  if (pathname === '/about') return { page: 'about' };
  if (pathname === '/contact') return { page: 'contact' };
  return { page: 'home' };
}

function buildUrlForRoute(
  page: PageView,
  options?: { productId?: string; category?: EyewearCategory | 'All' }
): string {
  switch (page) {
    case 'home':
      return '/';
    case 'shop':
      if (options?.category && options.category !== 'All') {
        return `/shop?category=${encodeURIComponent(options.category)}`;
      }
      return '/shop';
    case 'categories':
      return '/categories';
    case 'product':
      return `/product/${encodeURIComponent(options?.productId ?? PRODUCTS[0].id)}`;
    case 'cart':
      return '/cart';
    case 'checkout':
      return '/checkout';
    case 'account':
      return '/account';
    case 'about':
      return '/about';
    case 'contact':
      return '/contact';
    case 'admin-login':
      return '/admin/login';
    case 'admin':
      return '/admin';
    default:
      return '/';
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const initialRoute = useMemo(() => parseRouteFromLocation(), []);
  const [currentPage, setCurrentPage] = useState<PageView>(initialRoute.page);
  const [selectedProductId, setSelectedProductId] = useState<string>(
    initialRoute.productId ?? PRODUCTS[0].id
  );
  const [shopCategoryFilter, setShopCategoryFilter] = useState<EyewearCategory | 'All'>(
    initialRoute.category ?? 'All'
  );

  const [isStoreLoading, setIsStoreLoading] = useState<boolean>(true);
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [banners, setBanners] = useState<BannerItem[]>(DEFAULT_BANNERS);
  const [categories, setCategories] = useState<CategoryItem[]>(DEFAULT_CATEGORIES);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [cartSessionId] = useState<string>(() =>
    getOrCreateToken(CART_SESSION_KEY, 'cart')
  );

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(FALLBACK_CART_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const refreshStorefront = useCallback(async () => {
    try {
      const res = await fetch('/api/storefront');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.products)) setProducts(data.products);
      if (Array.isArray(data.banners)) setBanners(data.banners);
      if (Array.isArray(data.categories)) setCategories(data.categories);
      if (Array.isArray(data.reviews)) setReviews(data.reviews);
      if (data.settings) setSettings(data.settings);
    } catch {
      // Keep bundled fallback if offline
    } finally {
      setIsStoreLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStorefront();
  }, [refreshStorefront]);

  // Load persisted cart from DB cart_items
  useEffect(() => {
    fetch('/api/cart', {
      headers: { 'x-cart-session': cartSessionId },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.items) && data.items.length > 0) {
          setCart(data.items);
        }
      })
      .catch(() => undefined);
  }, [cartSessionId]);

  // Record visitor analytics once per load
  useEffect(() => {
    const visitorToken = getOrCreateToken(VISITOR_TOKEN_KEY, 'vis');
    fetch('/api/visitors/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitorToken }),
    }).catch(() => undefined);
  }, []);

  // Sync localStorage fallback cache for cart
  useEffect(() => {
    try {
      localStorage.setItem(FALLBACK_CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  // Listen to browser back/forward buttons
  useEffect(() => {
    const onPopState = () => {
      const next = parseRouteFromLocation();
      setCurrentPage(next.page);
      if (next.productId) setSelectedProductId(next.productId);
      if (next.category !== undefined) setShopCategoryFilter(next.category);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const navigateTo = useCallback(
    (
      page: PageView,
      options?: { productId?: string; category?: EyewearCategory | 'All' }
    ) => {
      if (options?.productId) {
        setSelectedProductId(options.productId);
      }
      if (options?.category !== undefined) {
        setShopCategoryFilter(options.category);
      }
      if (page !== 'checkout') {
        setLastOrder(null);
      }
      setCurrentPage(page);

      const targetUrl = buildUrlForRoute(page, options);
      if (window.location.pathname + window.location.search !== targetUrl) {
        window.history.pushState({}, '', targetUrl);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const navigateByUrl = useCallback(
    (url: string) => {
      const trimmed = url.trim();
      if (!trimmed) {
        navigateTo('shop', { category: 'All' });
        return;
      }
      if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
        window.location.href = trimmed;
        return;
      }
      if (trimmed.startsWith('/shop')) {
        const idx = trimmed.indexOf('?');
        const params = idx >= 0 ? new URLSearchParams(trimmed.slice(idx + 1)) : null;
        const cat = params?.get('category') ?? 'All';
        navigateTo('shop', { category: cat });
        return;
      }
      if (trimmed === '/categories') {
        navigateTo('categories');
        return;
      }
      if (trimmed.startsWith('/product/')) {
        navigateTo('product', { productId: trimmed.slice('/product/'.length) });
        return;
      }
      if (trimmed === '/about') {
        navigateTo('about');
        return;
      }
      if (trimmed === '/contact') {
        navigateTo('contact');
        return;
      }
      navigateTo('shop', { category: 'All' });
    },
    [navigateTo]
  );

  const addToCart = (product: Product, color?: FrameColor, quantity = 1) => {
    const chosenColor = color ?? product.colors[0] ?? { name: 'Standard', hex: '#111111' };

    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (item) =>
          item.productId === product.id &&
          item.selectedColor.name === chosenColor.name
      );

      if (existingIdx >= 0) {
        return prev.map((item, idx) =>
          idx === existingIdx ? { ...item, quantity: item.quantity + quantity } : item
        );
      }

      return [
        ...prev,
        {
          productId: product.id,
          selectedColor: chosenColor,
          quantity,
        },
      ];
    });

    fetch('/api/cart', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-cart-session': cartSessionId,
      },
      body: JSON.stringify({
        productId: product.id,
        colorName: chosenColor.name,
        colorHex: chosenColor.hex,
        colorFilter: chosenColor.imageFilter ?? null,
        quantity,
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.items)) setCart(data.items);
      })
      .catch(() => undefined);

    setToastMessage(`Added ${product.name} (${chosenColor.name}) to Cart`);
  };

  const updateQuantity = (index: number, delta: number) => {
    const target = cart[index];
    if (!target) return;
    const nextQty = target.quantity + delta;

    setCart((prev) =>
      prev
        .map((item, idx) => (idx === index ? { ...item, quantity: nextQty } : item))
        .filter((item) => item.quantity > 0)
    );

    fetch('/api/cart', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-cart-session': cartSessionId,
      },
      body: JSON.stringify({
        productId: target.productId,
        colorName: target.selectedColor.name,
        quantity: nextQty,
      }),
    }).catch(() => undefined);
  };

  const removeFromCart = (index: number) => {
    const target = cart[index];
    setCart((prev) => prev.filter((_, idx) => idx !== index));

    if (target) {
      fetch(
        `/api/cart?productId=${encodeURIComponent(target.productId)}&colorName=${encodeURIComponent(
          target.selectedColor.name
        )}`,
        {
          method: 'DELETE',
          headers: { 'x-cart-session': cartSessionId },
        }
      ).catch(() => undefined);
    }
  };

  const clearCart = () => {
    setCart([]);
    fetch('/api/cart', {
      method: 'DELETE',
      headers: { 'x-cart-session': cartSessionId },
    }).catch(() => undefined);
  };

  const addReview = async (review: Omit<Review, 'id' | 'date' | 'verifiedPurchase'>) => {
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(review),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.review) {
          setReviews((prev) => [data.review, ...prev]);
          refreshStorefront();
          setToastMessage('Thank you! Your Sand Peter frame review has been published.');
          return;
        }
      }
    } catch {
      // Fallback below
    }
    const newReview: Review = {
      ...review,
      id: `rev-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      verifiedPurchase: true,
    };
    setReviews((prev) => [newReview, ...prev]);
    setToastMessage('Thank you! Your Sand Peter frame review has been published.');
  };

  const { cartCount, subtotal, shippingFee, totalAmount } = useMemo(() => {
    let count = 0;
    let sum = 0;
    for (const item of cart) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) continue;
      count += item.quantity;
      sum += product.price * item.quantity;
    }
    const shipping =
      sum === 0 || sum >= settings.freeShippingThreshold ? 0 : settings.standardShippingFee;
    return {
      cartCount: count,
      subtotal: sum,
      shippingFee: shipping,
      totalAmount: sum + shipping,
    };
  }, [cart, products, settings.freeShippingThreshold, settings.standardShippingFee]);

  const uploadPaymentScreenshot = async (file: File): Promise<string> => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type.toLowerCase())) {
      throw new Error('Please upload a JPG, PNG, or WebP payment screenshot.');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Screenshot file size must be under 5 MB.');
    }

    const dataBase64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(new Error('Failed to read screenshot file.'));
      reader.readAsDataURL(file);
    });

    const res = await fetch('/api/orders/payment-screenshot', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-cart-session': cartSessionId,
      },
      body: JSON.stringify({
        mimeType: file.type,
        dataBase64,
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.url) {
      throw new Error(data.error || 'Could not upload payment screenshot.');
    }
    return String(data.url);
  };

  const placeOrder = async (customer: {
    customerName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    postalCode: string;
    paymentMethod: PaymentMethod;
    paymentScreenshot?: string;
  }): Promise<OrderRecord> => {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-cart-session': cartSessionId,
      },
      body: JSON.stringify({
        ...customer,
        items: cart.map((item) => ({
          productId: item.productId,
          colorName: item.selectedColor.name,
          quantity: item.quantity,
        })),
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Unable to complete your order.');
    }

    const record = data.order as OrderRecord;
    setOrders((prev) => [record, ...prev]);
    setLastOrder(record);
    setCart([]);
    refreshStorefront();
    return record;
  };

  const submitContactForm = async (
    data: Omit<ContactSubmission, 'id' | 'createdAt'>
  ): Promise<boolean> => {
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) return false;
      setToastMessage('Message received by Infinity Eyewear Concierge.');
      return true;
    } catch {
      return false;
    }
  };

  const dismissToast = () => {
    setToastMessage(null);
  };

  return (
    <StoreContext.Provider
      value={{
        currentPage,
        selectedProductId,
        shopCategoryFilter,
        isStoreLoading,
        products,
        banners,
        categories,
        settings,
        cart,
        cartCount,
        subtotal,
        shippingFee,
        totalAmount,
        reviews,
        orders,
        lastOrder,
        toastMessage,
        refreshStorefront,
        navigateTo,
        navigateByUrl,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        addReview,
        placeOrder,
        uploadPaymentScreenshot,
        submitContactForm,
        dismissToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within StoreProvider');
  }
  return ctx;
}
