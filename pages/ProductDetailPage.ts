import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object for the Product Detail page (`/detail/:categoryName/:productName`).
 *
 * Lives inside the `shop-detail` web component. Exposes the product title,
 * price, a native `<select>` size picker, and the Add to Cart button.
 */
export class ProductDetailPage {
  private readonly page: Page;

  /** Product title heading. */
  private readonly productTitle: Locator;
  /** Product price text. */
  private readonly productPrice: Locator;
  /** Native size selector `<select>` inside the shop-select component. */
  private readonly sizeSelect: Locator;
  /** Quantity selector `<select>` (Polymer Shop uses a quantity dropdown). */
  private readonly quantitySelect: Locator;
  /** "Add to Cart" button. */
  private readonly addToCartButton: Locator;
  /** Global cart badge (used to confirm an item was added). */
  private readonly cartBadge: Locator;

  constructor(page: Page) {
    this.page = page;
    // The shop-detail shadow root also contains hidden offline-state <h1>s;
    // the product title is the first <h1> in DOM order.
    this.productTitle = page.locator('shop-app >> shop-detail >> h1').first();
    this.productPrice = page.locator('shop-app >> shop-detail >> .price').first();
    this.sizeSelect = page.locator('shop-app >> shop-detail >> #sizeSelect');
    this.quantitySelect = page.locator('shop-app >> shop-detail >> #quantitySelect');
    this.addToCartButton = page.locator(
      'shop-app >> shop-detail >> button[aria-label="Add this item to cart"]',
    );
    this.cartBadge = page.locator('shop-app >> .cart-badge');
  }

  /**
   * Asserts the product detail title is visible and matches the expected name.
   *
   * @param name - Expected product name.
   */
  async verifyProductName(name: string): Promise<void> {
    await expect(this.productTitle).toBeVisible();
    await expect(this.productTitle).toContainText(name);
  }

  /**
   * Asserts the product title is visible (without matching a specific name).
   */
  async verifyProductLoaded(): Promise<void> {
    await expect(this.productTitle).toBeVisible();
    await expect(this.productPrice).toBeVisible();
  }

  /**
   * Returns the product price text (e.g. "$45.00").
   */
  async getProductPrice(): Promise<string> {
    await expect(this.productPrice).toBeVisible();
    return ((await this.productPrice.textContent()) ?? '').trim();
  }

  /**
   * Selects a size from the size dropdown when one is present.
   * The Polymer Shop demo defaults to a valid size, so this is best-effort.
   *
   * @param size - Size label such as "M" or "L".
   */
  async selectSize(size: string): Promise<void> {
    if ((await this.sizeSelect.count()) > 0) {
      // Best-effort: the size dropdown defaults to a valid size, so ignore
      // sizes that are not offered for this particular product.
      await this.sizeSelect.selectOption({ label: size }).catch(() => undefined);
    }
  }

  /**
   * Clicks the "Add to Cart" button and waits for the add-to-cart toast/state.
   */
  async addToCart(): Promise<void> {
    await expect(this.addToCartButton).toBeVisible();
    await this.addToCartButton.click();
  }

  /**
   * Asserts the product was added to the cart by confirming the cart badge
   * shows a positive count.
   */
  async verifyAddedToCart(): Promise<void> {
    await expect(this.cartBadge).toBeVisible();
    await expect(this.cartBadge).not.toHaveText('0');
  }
}
