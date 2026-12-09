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

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.dataset.theme = 'light';
  useShopStore.setState({ products: [], status: 'idle', items: [] });
  vi.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    json: () => Promise.resolve(mockProducts),
  } as Response);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Mini-Shop integration', () => {
  it('adds products to cart, updates quantities, persists across routes, and toggles theme', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <MemoryRouter initialEntries={['/']}>
          <AppRoutes />
        </MemoryRouter>
      </ThemeProvider>,
    );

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
});
