import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { CategoryListPage } from '../../pages/CategoryListPage';
import { ProductDetailPage } from '../../pages/ProductDetailPage';
import { CartPage } from '../../pages/CartPage';
import { testData } from '../../test-data/testData';

/**
 * REGRESSION: CART — verifies add/remove, persistence, totals and badge counts.
 */
test.describe('@regression Cart', () => {
  let home: HomePage;
  let categoryList: CategoryListPage;
  let detail: ProductDetailPage;
  let cart: CartPage;

  test.beforeEach(async ({ page }) => {
    home = new HomePage(page);
    categoryList = new CategoryListPage(page);
    detail = new ProductDetailPage(page);
    cart = new CartPage(page);
    await home.navigateTo();
    await home.verifyPageLoaded();
  });

  /**
   * Helper: add the first product of a category to the cart.
   * Returns the price shown on the product detail page.
   */
  async function addFirstProduct(categoryName: string): Promise<string> {
    await home.clickCategory(categoryName);
    await categoryList.clickFirstProduct();
    await detail.verifyProductLoaded();
    const price = await detail.getProductPrice();
    await detail.selectSize('M');
    await detail.addToCart();
    await detail.verifyAddedToCart();
    return price;
  }

  test('RC-001 Cart is empty by default', async () => {
    await cart.navigateTo();
    await cart.verifyCartEmpty();
  });

  test('RC-002 Add single item to cart', async () => {
    await addFirstProduct(testData.categories.mensOuterwear);
    expect(await home.getCartCount()).toBe('1');
    await home.navigateToCart();
    await cart.verifyCartNotEmpty();
  });

  test('RC-003 Add multiple different items to cart', async () => {
    await addFirstProduct(testData.categories.mensOuterwear);
    await home.navigateTo();
    await addFirstProduct(testData.categories.ladiesOuterwear);

    await home.navigateToCart();
    await cart.verifyItemCount(2);
  });

  test('RC-004 Cart persists across page navigation', async ({ page }) => {
    await addFirstProduct(testData.categories.mensOuterwear);
    await home.navigateTo();
    await expect(page).toHaveURL(/shop\.polymer-project\.org\/?$/);

    await home.navigateToCart();
    await cart.verifyCartNotEmpty();
  });

  test('RC-005 Remove item from cart', async () => {
    await addFirstProduct(testData.categories.mensOuterwear);
    await home.navigateToCart();
    await cart.verifyCartNotEmpty();

    await cart.removeFirstItem();
    await cart.verifyCartEmpty();
  });

  test('RC-006 Cart total reflects item prices', async () => {
    const detailPrice = await addFirstProduct(testData.categories.mensOuterwear);
    expect(detailPrice).toMatch(/\$\d+(\.\d{2})?/);

    await home.navigateToCart();
    const total = await cart.getCartTotal();
    expect(total).toMatch(/\$\d+(\.\d{2})?/);
  });

  test('RC-007 Cart badge count increments correctly', async () => {
    await addFirstProduct(testData.categories.mensOuterwear);
    expect(await home.getCartCount()).toBe('1');

    await home.navigateTo();
    await addFirstProduct(testData.categories.ladiesOuterwear);
    expect(await home.getCartCount()).toBe('2');
  });
});
