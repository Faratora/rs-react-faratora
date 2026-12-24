import { test, expect, type Page } from '@playwright/test';

const PRODUCTS = [
  { id: 1, title: 'Test Product A', price: 10, image: '/a.png', category: 'test' },
  { id: 2, title: 'Test Product B', price: 25, image: '/b.png', category: 'test' },
];

const CART_STORAGE_KEY = 'mini-shop:cart';

async function setup(page: Page): Promise<void> {
  await page.addInitScript(() => {
    if (!window.sessionStorage.getItem('e2e-initialized')) {
      window.localStorage.clear();
      window.sessionStorage.setItem('e2e-initialized', '1');
    }
  });
  await page.route('**/products**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(PRODUCTS),
    }),
  );
}

test.beforeEach(async ({ page }) => {
  await setup(page);
});

test('adds a product to the cart', async ({ page }) => {
  await page.goto('/');
  const cart = page.getByRole('complementary', { name: 'Shopping cart' });

  await expect(page.getByRole('heading', { name: 'Test Product A' })).toBeVisible();
  await expect(cart.getByRole('heading', { name: 'Cart (0)' })).toBeVisible();

  await page.getByRole('button', { name: 'Add to cart' }).first().click();

  await expect(cart.getByRole('heading', { name: 'Cart (1)' })).toBeVisible();
  await expect(cart.getByText('Test Product A')).toBeVisible();
  await expect(cart.getByText('Total: $10.00')).toBeVisible();
});

test('changes item quantity and recalculates total', async ({ page }) => {
  await page.goto('/');
  const cart = page.getByRole('complementary', { name: 'Shopping cart' });

  await page.getByRole('button', { name: 'Add to cart' }).first().click();
  await expect(cart.getByRole('heading', { name: 'Cart (1)' })).toBeVisible();
  await expect(cart.getByText('Total: $10.00')).toBeVisible();

  await cart.getByRole('button', { name: 'Increase Test Product A' }).click();
  await expect(cart.getByRole('heading', { name: 'Cart (2)' })).toBeVisible();
  await expect(cart.getByText('Total: $20.00')).toBeVisible();

  await cart.getByRole('button', { name: 'Decrease Test Product A' }).click();
  await expect(cart.getByRole('heading', { name: 'Cart (1)' })).toBeVisible();
  await expect(cart.getByText('Total: $10.00')).toBeVisible();
});

test('cart persists across navigation and reload', async ({ page }) => {
  await page.goto('/');
  const cart = page.getByRole('complementary', { name: 'Shopping cart' });

  await page.getByRole('button', { name: 'Add to cart' }).first().click();
  await expect(cart.getByRole('heading', { name: 'Cart (1)' })).toBeVisible();

  await page.getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL(/\/about$/u);
  await expect(cart.getByRole('heading', { name: 'Cart (1)' })).toBeVisible();
  await expect(cart.getByText('Test Product A')).toBeVisible();

  await page.getByRole('link', { name: 'Back to products' }).click();
  await expect(page.getByRole('heading', { name: 'Test Product A' })).toBeVisible();
  await expect(cart.getByRole('heading', { name: 'Cart (1)' })).toBeVisible();

  await page.reload();
  await expect(cart.getByRole('heading', { name: 'Cart (1)' })).toBeVisible();
  await expect(cart.getByText('Test Product A')).toBeVisible();
  await expect(cart.getByText('Total: $10.00')).toBeVisible();

  const stored = await page.evaluate((key) => window.localStorage.getItem(key), CART_STORAGE_KEY);
  expect(stored).not.toBeNull();

  const parsed = JSON.parse(stored ?? '{}') as {
    state?: { items?: Array<{ product: { id: number }; quantity: number }> };
  };
  expect(parsed.state?.items).toHaveLength(1);
  expect(parsed.state?.items?.[0]?.product.id).toBe(1);
  expect(parsed.state?.items?.[0]?.quantity).toBe(1);
});

test('shows fallback catalog on API error and recovers after retry', async ({ page }) => {
  let shouldFail = true;
  await page.unroute('**/products**');
  await page.route('**/products**', (route) =>
    shouldFail
      ? route.fulfill({ status: 500, contentType: 'application/json', body: '{}' })
      : route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(PRODUCTS),
        }),
  );

  await page.goto('/');

  await expect(page.getByRole('alert')).toHaveText(
    'Could not reach the products API. Showing the local catalog instead.',
  );
  await expect(page.getByRole('heading', { name: 'Wireless Mechanical Keyboard' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();

  shouldFail = false;
  await page.getByRole('button', { name: 'Retry' }).click();

  await expect(page.getByRole('heading', { name: 'Test Product A' })).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('toggles theme and persists it across reload', async ({ page }) => {
  await page.goto('/');
  const html = page.locator('html');
  const toggle = page.getByRole('button', { name: 'Toggle theme' });

  await expect(html).toHaveAttribute('data-theme', 'light');
  await expect(toggle).toHaveText('Dark mode');

  await toggle.click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(toggle).toHaveText('Light mode');

  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(toggle).toHaveText('Light mode');

  await toggle.click();
  await expect(html).toHaveAttribute('data-theme', 'light');
});
