import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object for the Category List page (`/list/:categoryName`).
 *
 * Renders a grid of `shop-list-item` product cards inside the `shop-list`
 * web component's shadow root.
 */
export class CategoryListPage {
  private readonly page: Page;

  /** Category heading (e.g. "Men's Outerwear"). */
  private readonly categoryHeading: Locator;
  /** All product cards in the grid. */
  private readonly productCards: Locator;

  constructor(page: Page) {
    this.page = page;
    // The shop-list shadow root also contains hidden offline-state <h1>s
    // ("Couldn't reach the server" / "No internet connection"); the real
    // category heading is the first <h1> in DOM order.
    this.categoryHeading = page.locator('shop-app >> shop-list >> h1').first();
    // Each product is an <a href="/detail/..."> wrapping a <shop-list-item>;
    // the anchor is the reliable click + count target.
    this.productCards = page.locator('shop-app >> shop-list >> a[href^="/detail/"]');
  }

  /**
   * Asserts the category heading is visible and matches the expected name.
   *
   * @param categoryName - Expected display name, e.g. "Men's Outerwear".
   */
  async verifyCategory(categoryName: string): Promise<void> {
    await expect(this.categoryHeading).toBeVisible();
    await expect(this.categoryHeading).toHaveText(new RegExp(escapeRegExp(categoryName), 'i'));
  }

  /**
   * Returns the number of product cards currently displayed in the grid.
   * Waits for at least one card to render before counting.
   */
  async getProductCount(): Promise<number> {
    await expect(this.productCards.first()).toBeVisible();
    return this.productCards.count();
  }

  /**
   * Clicks a product card by its visible name.
   *
   * @param productName - The product title text to click.
   */
  async clickProduct(productName: string): Promise<void> {
    const product = this.page
      .locator('shop-app >> shop-list >> a[href^="/detail/"]')
      .filter({ has: this.page.locator('.title', { hasText: productName }) })
      .first();
    await product.click();
    await this.page.waitForURL('**/detail/**');
  }

  /**
   * Clicks the first product card in the grid.
   */
  async clickFirstProduct(): Promise<void> {
    await expect(this.productCards.first()).toBeVisible();
    await this.productCards.first().click();
    await this.page.waitForURL('**/detail/**');
  }
}

/** Escapes a string for safe use inside a RegExp. */
function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
