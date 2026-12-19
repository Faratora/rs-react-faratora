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

  await expect(page.getByText('Test Product A')).toBeVisible();

  await page
    .getByRole('button', { name: /add to cart/iu })
    .first()
    .click();

  // Заголовок корзины "Cart (1)"
  await expect(page.getByRole('heading', { name: /cart \(\d+\)/iu })).toBeVisible();
});

test('changes item quantity and recalculates total', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('button', { name: /add to cart/iu })
    .first()
    .click();
  await expect(page.getByRole('heading', { name: /cart \(\d+\)/iu })).toBeVisible();

  // Увеличиваем количество
  await page
    .getByRole('button', { name: /increase/iu })
    .first()
    .click();

  // Итог: 10 * 2 = 20 — формат зависит от твоей валюты, подстроим при необходимости
  await expect(page.locator('.cart-total')).toHaveText('Total: $20.00');

  // Уменьшаем обратно
  await page
    .getByRole('button', { name: /decrease/iu })
    .first()
    .click();
  await expect(page.locator('.cart-total')).toHaveText('Total: $10.00');
});

test('cart persists across navigation and reload', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('button', { name: /add to cart/iu })
    .first()
    .click();
  await expect(page.getByRole('heading', { name: /cart \(\d+\)/iu })).toBeVisible();

  // Навигация на /about — корзина на месте
  await page.getByRole('link', { name: /about/iu }).click();
  await expect(page).toHaveURL(/\/about$/u);
  await expect(page.getByRole('heading', { name: /cart \(\d+\)/iu })).toBeVisible();

  // Возврат на главную
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /cart \(\d+\)/iu })).toBeVisible();

  // Перезагрузка — восстановление из localStorage
  await page.reload();
  await expect(page.getByRole('heading', { name: /cart \(\d+\)/iu })).toBeVisible();

  // Проверяем, что данные реально в localStorage под правильным ключом
  const stored = await page.evaluate((key) => window.localStorage.getItem(key), CART_STORAGE_KEY);
  expect(stored).not.toBeNull();
});

test('toggles theme and sets data-theme on <html>', async ({ page }) => {
  await page.goto('/');
  const html = page.locator('html');

  // Ждём, пока ThemeContext применит тему через useEffect
  await page.waitForLoadState('networkidle');

  const initial = await html.getAttribute('data-theme');
  expect(['light', 'dark', null]).toContain(initial);

  await page.getByRole('button', { name: /toggle theme/iu }).click();

  // toHaveAttribute сам ретраит, пока useEffect не отработает
  const after = initial === 'dark' ? 'light' : 'dark';
  await expect(html).toHaveAttribute('data-theme', after);

  // Перезагрузка — тема сохранилась
  await page.reload();
  await page.waitForLoadState('networkidle');
  await expect(page.locator('html')).toHaveAttribute('data-theme', after);
});
