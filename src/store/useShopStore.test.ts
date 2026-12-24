import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FALLBACK_PRODUCTS } from '../data/products';
import type { Product } from '../types/shop';
import { selectCartCount, selectCartItems, selectCartTotal, useShopStore } from './useShopStore';

const sampleProduct: Product = {
  id: 10,
  title: 'Test Headphones',
  price: 50,
  category: 'audio',
  image: 'https://example.com',
};

const secondProduct: Product = {
  id: 11,
  title: 'Test Cable',
  price: 19.95,
  category: 'audio',
  image: 'https://example.com',
};

beforeEach(() => {
  window.localStorage.clear();
  useShopStore.setState({ products: [], status: 'idle', items: [] });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useShopStore cart actions', () => {
  it('adds items and increments duplicates instead of creating a second row', () => {
    const store = useShopStore.getState();
    store.addToCart(sampleProduct);
    store.addToCart(sampleProduct);

    expect(useShopStore.getState().items).toHaveLength(1);
    expect(useShopStore.getState().items[0]?.quantity).toBe(2);
  });

  it('updates quantity, removes items on zero or negative quantity, removes and clears', () => {
    const store = useShopStore.getState();
    store.addToCart(sampleProduct);
    store.addToCart(secondProduct);

    store.updateQuantity(10, 5);
    expect(useShopStore.getState().items[0]?.quantity).toBe(5);

    store.updateQuantity(10, 0);
    expect(useShopStore.getState().items.map((item) => item.product.id)).toEqual([11]);

    store.updateQuantity(11, -2);
    expect(useShopStore.getState().items).toHaveLength(0);

    store.addToCart(sampleProduct);
    store.addToCart(secondProduct);
    store.removeFromCart(10);
    expect(useShopStore.getState().items.map((item) => item.product.id)).toEqual([11]);

    store.clearCart();
    expect(useShopStore.getState().items).toHaveLength(0);
  });
});

describe('useShopStore cart selectors', () => {
  it('derives cart item count and total via selectors', () => {
    expect(selectCartCount(useShopStore.getState())).toBe(0);
    expect(selectCartTotal(useShopStore.getState())).toBe(0);

    useShopStore.setState({
      items: [
        { product: sampleProduct, quantity: 3 },
        { product: secondProduct, quantity: 2 },
      ],
    });

    const state = useShopStore.getState();
    expect(selectCartItems(state)).toHaveLength(2);
    expect(selectCartCount(state)).toBe(5);
    expect(selectCartTotal(state)).toBeCloseTo(189.9, 2);
  });
});

describe('useShopStore successful product loading', () => {
  it('loads products from the API', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve([sampleProduct]),
    } as Response);

    await useShopStore.getState().loadProducts();

    expect(useShopStore.getState().products).toEqual([sampleProduct]);
    expect(useShopStore.getState().status).toBe('succeeded');
  });

  it('uses the fallback catalog when the API returns an empty list', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve([]),
    } as Response);

    await useShopStore.getState().loadProducts();

    expect(useShopStore.getState().products).toEqual(FALLBACK_PRODUCTS);
    expect(useShopStore.getState().status).toBe('succeeded');
  });
});

describe('useShopStore product loading errors', () => {
  it('falls back to the local catalog with a failed status and retries later', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve([]),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve([sampleProduct]),
      } as Response);

    await useShopStore.getState().loadProducts();
    expect(useShopStore.getState().products).toEqual(FALLBACK_PRODUCTS);
    expect(useShopStore.getState().status).toBe('failed');

    await useShopStore.getState().loadProducts();
    expect(useShopStore.getState().products).toEqual([sampleProduct]);
    expect(useShopStore.getState().status).toBe('succeeded');
  });
});

describe('useShopStore concurrent product loading', () => {
  it('ignores concurrent loadProducts calls while a request is in flight', async () => {
    let resolveFetch: ((value: Response) => void) | undefined;
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        }),
    );

    const firstLoad = useShopStore.getState().loadProducts();
    const secondLoad = useShopStore.getState().loadProducts();

    expect(useShopStore.getState().status).toBe('loading');
    await secondLoad;
    expect(fetchMock).toHaveBeenCalledTimes(1);

    resolveFetch?.({
      ok: true,
      json: () => Promise.resolve([sampleProduct]),
    } as Response);
    await firstLoad;

    expect(useShopStore.getState().products).toEqual([sampleProduct]);
    expect(useShopStore.getState().status).toBe('succeeded');
  });
});

describe('useShopStore persistence', () => {
  it('persists only cart items to localStorage', () => {
    useShopStore.getState().addToCart(sampleProduct);

    const raw = window.localStorage.getItem('mini-shop:cart');
    expect(raw).not.toBeNull();

    const parsed = JSON.parse(raw ?? '{}') as { state?: Record<string, unknown> };
    expect(parsed.state).toEqual({ items: [{ product: sampleProduct, quantity: 1 }] });
  });

  it('ignores corrupted persisted state on rehydration', async () => {
    useShopStore.getState().addToCart(sampleProduct);
    window.localStorage.setItem('mini-shop:cart', '{not valid json');

    await expect(useShopStore.persist.rehydrate()).resolves.toBeUndefined();
    expect(useShopStore.getState().items).toHaveLength(1);
  });
});
