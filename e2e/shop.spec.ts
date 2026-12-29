import { test, expect } from '@playwright/test';

const product = {
  id: 1,
  title: 'Test Product',
  price: 10,
  description: 'd',
  category: 'c',
  image: 'p.png',
  rating: { rate: 4, count: 1 },
};

const product2 = {
  ...product,
  id: 2,
  title: 'Second Product',
  price: 20,
};

test.beforeEach(async ({ page }) => {
  await page.route('**/fakestoreapi.com/**', (route) =>
    route.fulfill({
      contentType: 'application/json',
      json: [product, product2],
    }),
  );
});

test('adds product to cart and updates header summary', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Test Product')).toBeVisible();

  await page
    .getByRole('button', { name: /add to cart/i })
    .first()
    .click();

  const header = page.locator('header');
  await expect(header).toContainText('1');
  await expect(header).toContainText('10.00');
});

test('increments and decrements item quantity in cart panel', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('button', { name: /add to cart/i })
    .first()
    .click();

  const aside = page.locator('aside');

  await aside.getByRole('button', { name: '+' }).click();
  await expect(aside.getByText('2', { exact: true })).toBeVisible();
  await expect(aside).toContainText('20.00');

  await aside.getByRole('button', { name: '-' }).click();
  await expect(aside.getByText('1', { exact: true })).toBeVisible();
  await expect(aside).toContainText('10.00');
});

test('persists cart items in localStorage across page reload', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('button', { name: /add to cart/i })
    .first()
    .click();

  const header = page.locator('header');
  await expect(header).toContainText('1');

  await page.reload();

  await expect(header).toContainText('1');
  await expect(header).toContainText('10.00');
  await expect(page.locator('aside').getByText('Test Product')).toBeVisible();
});

test('toggles theme attribute on html element', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  const themeButton = page.getByRole('button', { name: /theme/i });
  await themeButton.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await themeButton.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
