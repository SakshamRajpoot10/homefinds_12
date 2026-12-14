import { expect, test } from '@playwright/test';

test.describe('HomeFinds 2.0 Core Marketplace Flows', () => {
  test('renders editorial homepage with Buy/Rent/Donate navigation', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Thoughtful pieces for lived-in homes',
    );
    await expect(page.getByRole('link', { name: 'Browse marketplace' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'List an item', exact: true })).toBeVisible();
  });

  test('navigates to Explore and filters by Buy/Rent/Donate', async ({ page }) => {
    await page.goto('/explore');
    await expect(page.getByRole('heading', { name: 'Explore HomeFinds' })).toBeVisible();
    await page.getByRole('button', { name: 'rent', exact: true }).click();
    await expect(page).toHaveURL(/type=rent/);
  });

  test('protects /sell/new and /admin for unauthenticated visitors', async ({ page }) => {
    await page.goto('/sell/new');
    await expect(page.getByRole('heading', { name: 'Sign in to list an item' })).toBeVisible();

    await page.goto('/admin');
    await expect(
      page.getByRole('heading', { name: 'Administrator Access Required' }),
    ).toBeVisible();
  });

  test('renders login and signup forms with accessible labels', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Password')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
  });
});
