"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Product = {
  id: number;
  name: string;
  slug: string;
  description: string;
  brand: string | null;
  price: string;
  compareAtPrice: string | null;
  images: string[];
  categoryId: number | null;
  categoryName?: string | null;
  stock: number;
  rating: string;
  reviewCount: number;
  tags: string[];
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isFlashSale: boolean;
  createdAt?: string;
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  image: string;
  description: string | null;
};

export type CartLine = {
  productId: number;
  name: string;
  slug: string;
  price: number;
  image: string;
  qty: number;
  stock: number;
};

type CartState = {
  lines: CartLine[];
  addItem: (item: Omit<CartLine, "qty">, qty?: number) => void;
  removeItem: (productId: number) => void;
  updateQty: (productId: number, qty: number) => void;
  clear: () => void;
  total: () => number;
  count: () => number;
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      addItem: (item, qty = 1) => {
        const lines = get().lines;
        const existing = lines.find((l) => l.productId === item.productId);
        if (existing) {
          set({
            lines: lines.map((l) =>
              l.productId === item.productId
                ? { ...l, qty: Math.min(l.qty + qty, l.stock || 99) }
                : l
            ),
          });
        } else {
          set({ lines: [...lines, { ...item, qty }] });
        }
      },
      removeItem: (productId) =>
        set({ lines: get().lines.filter((l) => l.productId !== productId) }),
      updateQty: (productId, qty) =>
        set({
          lines: get()
            .lines.map((l) =>
              l.productId === productId ? { ...l, qty: Math.max(1, qty) } : l
            )
            .filter((l) => l.qty > 0),
        }),
      clear: () => set({ lines: [] }),
      total: () =>
        get().lines.reduce((sum, l) => sum + l.price * l.qty, 0),
      count: () => get().lines.reduce((sum, l) => sum + l.qty, 0),
    }),
    { name: "luxora-cart" }
  )
);

type WishlistState = {
  ids: number[];
  toggle: (id: number) => void;
  has: (id: number) => boolean;
};

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => {
        const ids = get().ids;
        set({
          ids: ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id],
        });
      },
      has: (id) => get().ids.includes(id),
    }),
    { name: "luxora-wishlist" }
  )
);

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
} | null;

type AuthState = {
  user: AuthUser;
  loading: boolean;
  setUser: (u: AuthUser) => void;
  refresh: () => Promise<void>;
};

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  loading: true,
  setUser: (u) => set({ user: u, loading: false }),
  refresh: async () => {
    try {
      const res = await fetch("/api/auth", { cache: "no-store" });
      const data = await res.json();
      set({ user: data.user ?? null, loading: false });
    } catch {
      set({ user: null, loading: false });
    }
  },
}));
