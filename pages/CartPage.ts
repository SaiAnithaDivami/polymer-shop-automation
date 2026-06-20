import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object for the Cart page (`/cart`).
 *
 * Lives inside the `shop-cart` web component. When empty it shows a
 * "Your cart is empty" message; otherwise it lists `shop-cart-item` rows,
 * a subtotal/total, and a Checkout button.
 */
export class CartPage {
  private readonly page: Page;

  /** All cart item rows. */
  private readonly cartItems: Locator;
  /** Empty-cart message shown when no items are present. */
  private readonly emptyMessage: Locator;
  /** Cart subtotal / total text. */
  private readonly cartTotal: Locator;
  /** Checkout button (anchor to /checkout). */
  private readonly checkoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cartItems = page.locator('shop-app >> shop-cart >> shop-cart-item');
    this.emptyMessage = page.locator('shop-app >> shop-cart >> .empty-cart');
    this.cartTotal = page.locator('shop-app >> shop-cart >> .subtotal');
    this.checkoutButton = page.locator('shop-app >> shop-cart >> a[href="/checkout"]');
  }

  /**
   * Navigates directly to the cart route.
   */
  async navigateTo(): Promise<void> {
    await this.page.goto('/cart');
    await this.page.waitForURL('**/cart');
  }

  /**
   * Asserts the cart contains at least one item.
   */
  async verifyCartNotEmpty(): Promise<void> {
    await expect(this.cartItems.first()).toBeVisible();
    expect(await this.cartItems.count()).toBeGreaterThan(0);
  }

  /**
   * Asserts a product with the given name is listed in the cart.
   *
   * @param name - Product name to look for.
   */
  async verifyProductInCart(name: string): Promise<void> {
    const item = this.page.locator('shop-app >> shop-cart >> shop-cart-item', {
      hasText: name,
    });
    await expect(item.first()).toBeVisible();
  }

  /**
   * Returns the number of distinct item rows currently in the cart.
   * Waits for the first row to render before counting so the value is stable.
   */
  async getItemCount(): Promise<number> {
    await expect(this.cartItems.first()).toBeVisible();
    return this.cartItems.count();
  }

  /**
   * Asserts the cart contains exactly the expected number of item rows,
   * retrying until the cart finishes hydrating.
   *
   * @param expected - Expected number of distinct item rows.
   */
  async verifyItemCount(expected: number): Promise<void> {
    await expect(this.cartItems).toHaveCount(expected);
  }

  /**
   * Returns the cart total text (e.g. "Total: $45.00").
   */
  async getCartTotal(): Promise<string> {
    await expect(this.cartTotal).toBeVisible();
    return ((await this.cartTotal.textContent()) ?? '').trim();
  }

  /**
   * Removes a product from the cart by clicking its per-item delete button.
   * Each `shop-cart-item` exposes a `paper-icon-button` whose aria-label is
   * "Delete item <product name>".
   *
   * @param name - Product name of the item to remove.
   */
  async removeProduct(name: string): Promise<void> {
    const deleteButton = this.page.locator(
      `shop-app >> shop-cart >> shop-cart-item >> [aria-label*="${name}"]`,
    );
    await deleteButton.first().click();
  }

  /**
   * Removes the first item row in the cart by setting its quantity to 0.
   */
  async removeFirstItem(): Promise<void> {
    const firstRow = this.cartItems.first();
    await expect(firstRow).toBeVisible();
    await firstRow.locator('[aria-label^="Delete item"]').click();
  }

  /**
   * Asserts the cart is empty by checking the empty-state message.
   */
  async verifyCartEmpty(): Promise<void> {
    await expect(this.emptyMessage).toBeVisible();
  }

  /**
   * Clicks the Checkout button and waits for the checkout route to load.
   */
  async proceedToCheckout(): Promise<void> {
    await expect(this.checkoutButton).toBeVisible();
    await this.checkoutButton.click();
    await this.page.waitForURL('**/checkout');
  }
}
