import { FALLBACK_PRODUCTS } from '../data/products';
import type { CartItem, Product } from '../types/shop';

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

const dummyState: ShopState = {
  products: FALLBACK_PRODUCTS,
  status: 'succeeded',
  items: [],
  loadProducts: () => Promise.resolve(),
  addToCart: () => {},
  removeFromCart: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
};

export function useShopStore<T>(selector: (state: ShopState) => T): T {
  return selector(dummyState);
}
