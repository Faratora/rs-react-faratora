import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FALLBACK_PRODUCTS } from '../data/products';
import { useShopStore } from './useShopStore';

const sampleProduct = {
  id: 10,
  title: 'Test Headphones',
  price: 50,
  category: 'audio',
  image: 'https://example.com',
};

describe('useShopStore', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useShopStore.setState({ products: [], status: 'idle', items: [] });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('adds items, increments duplicates, updates quantity, and removes on zero', () => {
    const store = useShopStore.getState();
    store.addToCart(sampleProduct);
    store.addToCart(sampleProduct);
    expect(useShopStore.getState().items).toHaveLength(1);
    expect(useShopStore.getState().items[0]?.quantity).toBe(2);

    store.updateQuantity(10, 5);
    expect(useShopStore.getState().items[0]?.quantity).toBe(5);

    store.updateQuantity(10, 0);
    expect(useShopStore.getState().items).toHaveLength(0);
  });

  it('loads products from API and falls back on error', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve([sampleProduct]),
    } as Response);

    await useShopStore.getState().loadProducts();
    expect(useShopStore.getState().products).toEqual([sampleProduct]);

    useShopStore.setState({ products: [], status: 'idle' });
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network error'));

    await useShopStore.getState().loadProducts();
    expect(useShopStore.getState().products).toEqual(FALLBACK_PRODUCTS);
  });
});
