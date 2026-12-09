import { expect, test, type Page } from '@playwright/test';

const PLACEHOLDER_IMG = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';

const rick = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  image: PLACEHOLDER_IMG,
  origin: { name: 'Earth (C-137)' },
  location: { name: 'Citadel of Ricks' },
};

const morty = {
  ...rick,
  id: 2,
  name: 'Morty Smith',
};

async function stubRickAndMortyApi(page: Page) {
  await page.route('**/api/character**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('/api/character/2')) {
      await route.fulfill({ json: morty });
      return;
    }
    if (url.searchParams.get('name') === 'Morty') {
      await route.fulfill({
        json: { info: { count: 1, pages: 1, next: null, prev: null }, results: [morty] },
      });
      return;
    }
    if (url.searchParams.get('page') === '2') {
      await route.fulfill({
        json: { info: { count: 2, pages: 2, next: null, prev: 'p1' }, results: [morty] },
      });
      return;
    }
    await route.fulfill({
      json: { info: { count: 2, pages: 2, next: 'p2', prev: null }, results: [rick] },
    });
  });
}

test.describe('Character Catalog E2E', () => {
  test('paginates, opens/closes detail panel, and searches with URL sync', async ({ page }) => {
    await stubRickAndMortyApi(page);
    await page.goto('/');

    await expect(page).toHaveURL(/\/characters\?page=1/u);
    await expect(page.getByText('Rick Sanchez')).toBeVisible();

    await page.getByRole('button', { name: /next/iu }).click();
    await expect(page).toHaveURL(/\/characters\?page=2/u);
    await expect(page.getByText('Morty Smith')).toBeVisible();

    await page.getByRole('link', { name: /morty smith/iu }).click();
    await expect(page).toHaveURL(/\/characters\/2\?page=2/u);
    await expect(page.getByRole('heading', { name: /character details/iu })).toBeVisible();

    await page.getByRole('link', { name: /close details/iu }).click();
    await expect(page).toHaveURL(/\/characters\?page=2/u);
    await expect(page.getByRole('heading', { name: /character details/iu })).toBeHidden();

    await page.getByRole('textbox', { name: /search characters/iu }).fill('Morty');
    await page.getByRole('button', { name: /search/iu }).click();
    await expect(page).toHaveURL(/\/characters\?page=1&search=Morty/u);
    await expect(page.getByText('Page 1 of 1')).toBeVisible();
  });

  test('renders 404 page on unknown routes and navigates back', async ({ page }) => {
    await stubRickAndMortyApi(page);
    await page.goto('/non-existent-page');

    await expect(page.getByRole('heading', { name: /404/iu })).toBeVisible();
    await page.getByRole('link', { name: /return to characters catalog/iu }).click();
    await expect(page).toHaveURL(/\/characters\?page=1/u);
  });
});
