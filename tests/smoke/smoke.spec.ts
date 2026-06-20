import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { CategoryListPage } from '../../pages/CategoryListPage';
import { ProductDetailPage } from '../../pages/ProductDetailPage';
import { CartPage } from '../../pages/CartPage';
import { CheckoutPage } from '../../pages/CheckoutPage';
import { testData } from '../../test-data/testData';

/**
 * SMOKE TESTS — verify the app is up and core pages load.
 * Run before every deployment.
 */
test.describe('@smoke Polymer Shop — Smoke Suite', () => {
  test('SM-001 App loads and displays home page', async ({ page }) => {
    const home = new HomePage(page);
    await home.navigateTo();
    await home.verifyPageLoaded();
  });

  test('SM-002 Category list page loads', async ({ page }) => {
    const slug = testData.categorySlugs[testData.categories.mensOuterwear];
    await page.goto(`/list/${slug}`);
    const categoryList = new CategoryListPage(page);
    await categoryList.verifyCategory(testData.categories.mensOuterwear);
  });

  test('SM-003 Product detail page loads', async ({ page }) => {
    // Navigate Home -> Category -> first product to reach a valid detail URL.
    const home = new HomePage(page);
    const categoryList = new CategoryListPage(page);
    const detail = new ProductDetailPage(page);

    await home.navigateTo();
    await home.clickCategory(testData.categories.mensOuterwear);
    await categoryList.clickFirstProduct();
    await detail.verifyProductLoaded();
  });

  test('SM-004 Cart page loads', async ({ page }) => {
    const cart = new CartPage(page);
    await cart.navigateTo();
    // Cart renders whether empty or not — assert the route resolved.
    await expect(page).toHaveURL(/\/cart$/);
    await expect(page.locator('shop-app >> shop-cart')).toBeVisible();
  });

  test('SM-005 Checkout page loads', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    await checkout.navigateTo();
    await checkout.verifyPageLoaded();
  });
});
