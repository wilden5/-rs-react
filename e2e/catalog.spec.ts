import { test, expect } from '@playwright/test';

const rick = { id: 1, name: 'Rick Sanchez', image: 'rick.png', status: 'Alive', species: 'Human' };
const morty = { id: 2, name: 'Morty Smith', image: 'morty.png', status: 'Alive', species: 'Human' };

const listResponse = {
  info: { count: 40, pages: 2, next: null, prev: null },
  results: [rick, morty],
};
const detailResponse = {
  ...rick,
  gender: 'Male',
  origin: { name: 'Earth (C-137)' },
  location: { name: 'Earth' },
  episode: ['https://rickandmortyapi.com/api/episode/1'],
};

test.beforeEach(async ({ page }) => {
  await page.route('**rickandmortyapi.com/api/character**', (route) => {
    const url = route.request().url();
    const isDetail = /\/character\/\d+/.test(url);
    route.fulfill({
      contentType: 'application/json',
      json: isDetail ? detailResponse : listResponse,
    });
  });
});

test('paginates the list and syncs the page to the URL', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /character catalog/i })).toBeVisible();
  await expect(page.getByText(/Page 1 of 2/)).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(page.getByText(/Page 2 of 2/)).toBeVisible();
});

test('opens a character detail beside the list and closes it', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Rick Sanchez/i }).click();
  await expect(page).toHaveURL(/\/character\/1\?page=1/);
  await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
  await page.getByRole('button', { name: /close/i }).click();
  await expect(page).toHaveURL(/\/\?page=1/);
  await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toHaveCount(0);
});

test('search is reflected in the URL and resets the page', async ({ page }) => {
  await page.goto('/?page=2');
  await page.getByRole('searchbox').fill('rick');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page).toHaveURL(/search=rick/);
  await expect(page).toHaveURL(/page=1/);
  await expect(page.getByRole('link', { name: /Rick Sanchez/i })).toBeVisible();
});

test('shows 404 for an unknown route and links back', async ({ page }) => {
  await page.goto('/abracadabra');
  await expect(page.getByRole('heading', { name: '404' })).toBeVisible();
  await page.getByRole('link', { name: /back|home/i }).click();
  await expect(page.getByRole('heading', { name: /character catalog/i })).toBeVisible();
});
