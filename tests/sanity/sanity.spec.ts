import { test } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { CategoryListPage } from '../../pages/CategoryListPage';
import { ProductDetailPage } from '../../pages/ProductDetailPage';
import { CartPage } from '../../pages/CartPage';
import { CheckoutPage } from '../../pages/CheckoutPage';
import { testData } from '../../test-data/testData';

/**
 * SANITY TESTS — quick verification of critical business flows.
 * Run after every build.
 */
test.describe('@sanity Polymer Shop — Sanity Suite', () => {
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

  test('SN-001 Navigate from home to a category', async () => {
    await home.clickCategory(testData.categories.mensOuterwear);
    await categoryList.verifyCategory(testData.categories.mensOuterwear);
    const count = await categoryList.getProductCount();
    test.expect(count).toBeGreaterThan(0);
  });

  test('SN-002 Navigate from category to product detail', async () => {
    await home.clickCategory(testData.categories.mensOuterwear);
    await categoryList.clickFirstProduct();
    await detail.verifyProductLoaded();
  });

  test('SN-003 Add product to cart', async () => {
    await home.clickCategory(testData.categories.mensOuterwear);
    await categoryList.clickFirstProduct();
    await detail.selectSize('M');
    await detail.addToCart();
    await detail.verifyAddedToCart();
    test.expect(await home.getCartCount()).toBe('1');
  });

  test('SN-004 View cart with item', async () => {
    await home.clickCategory(testData.categories.mensOuterwear);
    await categoryList.clickFirstProduct();
    await detail.selectSize('M');
    await detail.addToCart();
    await detail.verifyAddedToCart();
    await home.navigateToCart();
    await cart.verifyCartNotEmpty();
  });

  test('SN-005 Complete end-to-end checkout', async ({ page }) => {
    const checkout = new CheckoutPage(page);

    await home.clickCategory(testData.categories.mensOuterwear);
    await categoryList.clickFirstProduct();
    await detail.selectSize('M');
    await detail.addToCart();
    await detail.verifyAddedToCart();

    await home.navigateToCart();
    await cart.verifyCartNotEmpty();
    await cart.proceedToCheckout();

    await checkout.verifyPageLoaded();
    await checkout.fillCheckoutForm(testData.checkout.valid);
    await checkout.placeOrder();
    await checkout.verifyOrderSuccess();
  });
});
