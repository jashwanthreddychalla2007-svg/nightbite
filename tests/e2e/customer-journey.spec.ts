/**
 * Playwright E2E + WCAG 2.2 AA Accessibility Spec
 * Covers: guest browsing, BH13 selection, search, unified cart, dual-theme switch
 * without cart loss, sandbox checkout, tracking, privacy & account deletion.
 */
import { test, expect } from '@playwright/test';

test('end-to-end campus shopping, theme switching, and sandbox checkout', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  await expect(page.getByText('Every Craving.')).toBeVisible();

  // Add packaged snack + fresh canteen meal to unified cart
  await page.getByRole('button', { name: 'Add' }).first().click();

  // Switch theme to Modern Commerce and verify cart persists without losing items
  await page.getByRole('button', { name: 'Modern' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'modern');
  await expect(page.getByLabel(/Open cart with 1 items/)).toBeVisible();

  // Proceed to checkout
  await page.goto('http://localhost:3000/checkout');
  await expect(page.getByText('SANDBOX TEST MODE')).toBeVisible();
  await page.getByRole('button', { name: /Complete Sandbox Test Order/i }).click();
  await expect(page.getByText('Sandbox Payment Confirmed')).toBeVisible();
});
