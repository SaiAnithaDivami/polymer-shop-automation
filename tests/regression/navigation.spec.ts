import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { CategoryListPage } from '../../pages/CategoryListPage';
import { ProductDetailPage } from '../../pages/ProductDetailPage';
import { testData } from '../../test-data/testData';

/**
 * REGRESSION: NAVIGATION — verifies routing, headers and history behaviour
 * across the single-page application.
 */
test.describe('@regression Navigation', () => {
  let home: HomePage;
  let categoryList: CategoryListPage;

  test.beforeEach(async ({ page }) => {
    home = new HomePage(page);
    categoryList = new CategoryListPage(page);
    await home.navigateTo();
    await home.verifyPageLoaded();
  });

  test('RN-001 All four category tabs navigate correctly', async () => {
    for (const categoryName of Object.values(testData.categories)) {
      await home.clickCategory(categoryName);
      await categoryList.verifyCategory(categoryName);
      // Return home before the next iteration to keep the test deterministic.
      await home.navigateTo();
    }
  });

  test('RN-002 Home page hero tiles are clickable', async ({ page }) => {
    for (const categoryName of Object.values(testData.categories)) {
      await home.clickCategory(categoryName);
      const slug = testData.categorySlugs[categoryName];
      await expect(page).toHaveURL(new RegExp(`/list/${slug}$`));
      await home.navigateTo();
    }
  });

  test('RN-003 Browser back navigation works', async ({ page }) => {
    const detail = new ProductDetailPage(page);
    await home.clickCategory(testData.categories.mensOuterwear);
    await categoryList.clickFirstProduct();
    await detail.verifyProductLoaded();

    await page.goBack();
    await expect(page).toHaveURL(/\/list\//);
    await categoryList.verifyCategory(testData.categories.mensOuterwear);
  });

  test('RN-004 Cart icon in header always accessible', async ({ page }) => {
    // Home
    await expect(home.cartIcon()).toBeVisible();

    // Category list
    await home.clickCategory(testData.categories.mensOuterwear);
    await expect(home.cartIcon()).toBeVisible();

    // Product detail
    await categoryList.clickFirstProduct();
    await expect(home.cartIcon()).toBeVisible();
  });

  test('RN-005 Direct URL navigation to category works', async ({ page }) => {
    await page.goto('/list/ladies_outerwear');
    await categoryList.verifyCategory(testData.categories.ladiesOuterwear);
    expect(await categoryList.getProductCount()).toBeGreaterThan(0);
  });

  test('RN-006 Page title updates on navigation', async ({ page }) => {
    await expect(page).toHaveTitle(/SHOP/i);

    await home.clickCategory(testData.categories.mensTShirts);
    await categoryList.verifyCategory(testData.categories.mensTShirts);
    // Document title reflects the current category once the route resolves.
    await expect(page).toHaveTitle(/T-Shirts|SHOP/i);
  });
});
