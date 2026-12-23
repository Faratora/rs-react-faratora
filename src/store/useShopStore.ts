import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { FALLBACK_PRODUCTS } from '../data/products';
import type { CartItem, Product } from '../types/shop';

const PRODUCTS_URL = ['https://', 'fakestoreapi', '.com/products?limit=8'].join('');

export interface ShopState {
  products: Product[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  items: CartItem[];
  loadProducts: () => Promise<void>;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
}

export const selectCartItems = (state: ShopState): CartItem[] => state.items;

export const selectCartCount = (state: ShopState): number =>
  state.items.reduce((sum, item) => sum + item.quantity, 0);

export const selectCartTotal = (state: ShopState): number =>
  state.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

export const useShopStore = create<ShopState>()(
  persist(
    (set, get) => ({
      products: [],
      status: 'idle',
      items: [],

      loadProducts: async () => {
        if (get().status === 'loading') return;
        set({ status: 'loading' });
        try {
          const response = await fetch(PRODUCTS_URL);
          if (!response.ok) throw new Error('Failed to fetch products');
          const data = (await response.json()) as Product[];
          set({ products: data.length > 0 ? data : FALLBACK_PRODUCTS, status: 'succeeded' });
        } catch {
          set({ products: FALLBACK_PRODUCTS, status: 'succeeded' });
        }
      },

      addToCart: (product) =>
        set((state) => {
          const existing = state.items.find((item) => item.product.id === product.id);
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
              ),
            };
          }
          return { items: [...state.items, { product, quantity: 1 }] };
        }),

      removeFromCart: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.product.id !== productId),
        })),

      updateQuantity: (productId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((item) => item.product.id !== productId)
              : state.items.map((item) =>
                  item.product.id === productId ? { ...item, quantity } : item,
                ),
        })),

      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'mini-shop:cart',
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
