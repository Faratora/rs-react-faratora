import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from './App';
import { ThemeProvider } from './context/ThemeContext';
import { useShopStore } from './store/useShopStore';

const mockProducts = [
  { id: 1, title: 'Mechanical Keyboard', price: 100, category: 'tech', image: 'img1.png' },
  { id: 2, title: 'Wireless Mouse', price: 40, category: 'tech', image: 'img2.png' },
];

const fetchMock = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>();

function renderShop() {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    </ThemeProvider>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.dataset.theme = 'light';
  useShopStore.setState({ products: [], status: 'idle', items: [] });
  fetchMock.mockReset();
  fetchMock.mockResolvedValue({
    ok: true,
    json: () => Promise.resolve(mockProducts),
  } as Response);
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Mini-Shop cart and theme flows', () => {
  it('adds products to cart, updates quantities, persists across routes, and toggles theme', async () => {
    const user = userEvent.setup();
    renderShop();

    const addButtons = await screen.findAllByRole('button', { name: /add to cart/iu });
    await user.click(addButtons[0]);
    expect(screen.getByRole('heading', { name: /cart \(1\)/iu })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /increase mechanical keyboard/iu }));
    expect(screen.getByText(/total: \$200\.00/iu)).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /about/iu }));
    expect(screen.getByRole('heading', { name: /about mini-shop/iu })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /cart \(2\)/iu })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /toggle theme/iu }));
    expect(document.documentElement.dataset.theme).toBe('dark');

    await user.click(screen.getByRole('button', { name: /remove mechanical keyboard/iu }));
    expect(screen.getByText(/your cart is empty/iu)).toBeInTheDocument();
  });

  it('decreases quantity and removes the item when it reaches zero', async () => {
    const user = userEvent.setup();
    renderShop();

    const addButtons = await screen.findAllByRole('button', { name: /add to cart/iu });
    await user.click(addButtons[0]);
    await user.click(screen.getByRole('button', { name: /decrease mechanical keyboard/iu }));

    expect(screen.getByRole('heading', { name: /cart \(0\)/iu })).toBeInTheDocument();
    expect(screen.getByText(/your cart is empty/iu)).toBeInTheDocument();
  });
});

describe('Mini-Shop product loading', () => {
  it('shows the fallback catalog with an alert and retries loading products', async () => {
    fetchMock.mockRejectedValueOnce(new Error('Network down')).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockProducts),
    } as Response);

    const user = userEvent.setup();
    renderShop();

    expect(await screen.findByRole('alert')).toHaveTextContent(/showing the local catalog/iu);
    expect(
      screen.getByRole('heading', { name: 'Wireless Mechanical Keyboard' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Retry' }));

    expect(await screen.findByRole('heading', { name: 'Mechanical Keyboard' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
