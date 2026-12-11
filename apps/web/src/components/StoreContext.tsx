'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  calculateAuthoritativeOrderTotals,
  validateUnifiedCartSources,
} from '@nightbite/business-rules';
import type {
  CartItemInput,
  CatalogProductView,
  HostelDeliveryPoint,
  OrderPricingBreakdown,
  SupportedLocale,
  ThemeMode,
} from '@nightbite/domain-types';
import { PILOT_HOSTELS, SYNTHETIC_DEMO_CATALOG } from '@/data/catalog';

export interface LocalOrderRecord {
  orderId: string;
  orderNumber: string;
  createdAt: string;
  status:
    | 'PAYMENT_PENDING'
    | 'CONFIRMED'
    | 'IN_PREPARATION'
    | 'READY_FOR_PICKUP'
    | 'OUT_FOR_DELIVERY'
    | 'DELIVERED';
  items: CartItemInput[];
  pricing: OrderPricingBreakdown;
  hostelLabel: string;
  handoverOtpPreview?: string; // Sandbox test mode only
  isTestOrder: boolean;
}

interface StoreContextValue {
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  locale: SupportedLocale;
  setLocale: (next: SupportedLocale) => void;
  selectedHostel: HostelDeliveryPoint;
  setSelectedHostel: (h: HostelDeliveryPoint) => void;
  cartItems: CartItemInput[];
  addToCart: (product: CatalogProductView) => { ok: boolean; error?: string };
  decrementFromCart: (variantId: string) => void;
  clearCart: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  pricing: OrderPricingBreakdown | null;
  favorites: string[];
  toggleFavorite: (productId: string) => void;
  recentSearches: string[];
  recordSearch: (q: string) => void;
  clearRecentSearches: () => void;
  orders: LocalOrderRecord[];
  placeTestOrder: (note?: string) => LocalOrderRecord;
  advanceTestOrderStatus: (orderId: string) => void;
  toast: string | null;
  dismissToast: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function applyThemeToDom(mode: ThemeMode) {
  const resolved =
    mode === 'system'
      ? window.matchMedia('(prefers-color-scheme: light)').matches
        ? 'modern'
        : 'midnight'
      : mode;
  document.documentElement.setAttribute('data-theme', resolved);
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>('midnight');
  const [locale, setLocaleState] = useState<SupportedLocale>('en-IN');
  const [selectedHostel, setSelectedHostel] = useState<HostelDeliveryPoint>(PILOT_HOSTELS[0]!);
  const [cartItems, setCartItems] = useState<CartItemInput[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([SYNTHETIC_DEMO_CATALOG[0]!.id]);
  const [recentSearches, setRecentSearches] = useState<string[]>(['cold brew', 'paneer wrap']);
  const [orders, setOrders] = useState<LocalOrderRecord[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const savedTheme = (localStorage.getItem('nb_theme') as ThemeMode | null) ?? 'midnight';
    setThemeState(savedTheme);
    applyThemeToDom(savedTheme);

    const savedCart = localStorage.getItem('nb_cart_v1');
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart) as CartItemInput[]);
      } catch {
        // Ignore malformed local storage
      }
    }
    const savedOrders = localStorage.getItem('nb_test_orders_v1');
    if (savedOrders) {
      try {
        setOrders(JSON.parse(savedOrders) as LocalOrderRecord[]);
      } catch {
        // Ignore
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('nb_cart_v1', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem('nb_test_orders_v1', JSON.stringify(orders));
  }, [orders]);

  const setTheme = (next: ThemeMode) => {
    setThemeState(next);
    localStorage.setItem('nb_theme', next);
    document.cookie = `nb_theme=${next}; path=/; max-age=31536000; SameSite=Lax`;
    applyThemeToDom(next);
  };

  const setLocale = (next: SupportedLocale) => {
    setLocaleState(next);
    localStorage.setItem('nb_locale', next);
  };

  const addToCart = (product: CatalogProductView): { ok: boolean; error?: string } => {
    const existing = cartItems.find((i) => i.variantId === product.variantId);
    const nextList: CartItemInput[] = existing
      ? cartItems.map((i) =>
          i.variantId === product.variantId ? { ...i, quantity: Math.min(25, i.quantity + 1) } : i,
        )
      : [
          ...cartItems,
          {
            variantId: product.variantId,
            sellerId: product.sellerId,
            partnerId: product.fulfillmentSource === 'CANTEEN_FRESH' ? product.sellerId : null,
            fulfillmentSource: product.fulfillmentSource,
            title: product.name,
            quantity: 1,
            unitPricePaise: product.disclosure.sellingPricePaise,
            mrpPaise: product.disclosure.mrpPaise,
            gstRateBps: product.gstRateBps,
            taxClassification: product.taxClassification,
          },
        ];

    const check = validateUnifiedCartSources(nextList);
    if (!check.valid) {
      setToast(check.message ?? 'Cannot add item.');
      return { ok: false, error: check.message };
    }
    setCartItems(nextList);
    setToast(`Added ${product.name}`);
    return { ok: true };
  };

  const decrementFromCart = (variantId: string) => {
    setCartItems((prev) =>
      prev
        .map((i) => (i.variantId === variantId ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0),
    );
  };

  const clearCart = () => setCartItems([]);

  const pricing = useMemo(() => {
    if (cartItems.length === 0) return null;
    try {
      return calculateAuthoritativeOrderTotals({
        items: cartItems,
        deliveryFeePaise: selectedHostel.deliveryFeePaise,
        discountPaise: 0,
      });
    } catch {
      return null;
    }
  }, [cartItems, selectedHostel.deliveryFeePaise]);

  const toggleFavorite = (productId: string) => {
    setFavorites((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    );
  };

  const recordSearch = (q: string) => {
    const cleaned = q.trim();
    if (!cleaned) return;
    setRecentSearches((prev) => [cleaned, ...prev.filter((x) => x.toLowerCase() !== cleaned.toLowerCase())].slice(0, 6));
  };

  const clearRecentSearches = () => setRecentSearches([]);

  const placeTestOrder = (note?: string): LocalOrderRecord => {
    if (!pricing || cartItems.length === 0) {
      throw new Error('Cart is empty');
    }
    const orderId = crypto.randomUUID();
    const orderNumber = `NB-TEST-${Date.now().toString().slice(-6)}`;
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const record: LocalOrderRecord = {
      orderId,
      orderNumber,
      createdAt: new Date().toISOString(),
      status: 'CONFIRMED',
      items: cartItems,
      pricing,
      hostelLabel: `${selectedHostel.hostelCode} · ${selectedHostel.locationLabel}`,
      handoverOtpPreview: note ? `${otp} (Note saved)` : otp,
      isTestOrder: true,
    };
    setOrders((prev) => [record, ...prev]);
    setCartItems([]);
    setCartOpen(false);
    return record;
  };

  const advanceTestOrderStatus = (orderId: string) => {
    const flow: LocalOrderRecord['status'][] = [
      'PAYMENT_PENDING',
      'CONFIRMED',
      'IN_PREPARATION',
      'READY_FOR_PICKUP',
      'OUT_FOR_DELIVERY',
      'DELIVERED',
    ];
    setOrders((prev) =>
      prev.map((o) => {
        if (o.orderId !== orderId) return o;
        const idx = flow.indexOf(o.status);
        const next = flow[Math.min(flow.length - 1, idx + 1)]!;
        return { ...o, status: next };
      }),
    );
  };

  return (
    <StoreContext.Provider
      value={{
        theme,
        setTheme,
        locale,
        setLocale,
        selectedHostel,
        setSelectedHostel,
        cartItems,
        addToCart,
        decrementFromCart,
        clearCart,
        cartOpen,
        setCartOpen,
        pricing,
        favorites,
        toggleFavorite,
        recentSearches,
        recordSearch,
        clearRecentSearches,
        orders,
        placeTestOrder,
        advanceTestOrderStatus,
        toast,
        dismissToast: () => setToast(null),
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
