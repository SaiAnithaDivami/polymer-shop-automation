import { Page, Locator, expect } from '@playwright/test';
import { testData } from '../test-data/testData';

/**
 * Page Object for the Polymer Shop Home page (`/`).
 *
 * The app is a Polymer Web Components PWA, so elements live inside open
 * shadow roots. Playwright's CSS engine pierces open shadow DOM automatically,
 * and the `>>` combinator is used to make shadow-boundary hops explicit.
 */
export class HomePage {
  private readonly page: Page;

  /** "SHOP" brand logo / app title in the header. */
  private readonly appTitle: Locator;
  /** Category navigation tabs container (desktop). */
  private readonly categoryTabs: Locator;
  /** Cart icon button in the header. */
  private readonly cartButton: Locator;
  /** Numeric badge overlaid on the cart icon. */
  private readonly cartBadge: Locator;
  /** Hero/grid category tile links on the home page body. */
  private readonly categoryTiles: Locator;

  constructor(page: Page) {
    this.page = page;
    this.appTitle = page.locator('shop-app >> a[href="/"]', { hasText: 'SHOP' }).first();
    this.categoryTabs = page.locator('shop-app >> shop-tabs');
    // The header exposes a visible cart icon button; a second, offscreen
    // anchor to /cart can also exist, so filter to the visible control.
    this.cartButton = page
      .locator('shop-app >> a[href="/cart"]')
      .filter({ visible: true })
      .first();
    this.cartBadge = page.locator('shop-app >> .cart-badge');
    this.categoryTiles = page.locator('shop-app >> shop-home >> a[href^="/list/"]');
  }

  /**
   * Navigates to the Polymer Shop home page (base URL) and waits for the
   * SPA shell to finish rendering.
   */
  async navigateTo(): Promise<void> {
    await this.page.goto('/');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Asserts that the home page has loaded by verifying the "SHOP" title is visible.
   */
  async verifyPageLoaded(): Promise<void> {
    await expect(this.appTitle).toBeVisible();
  }

  /**
   * Clicks a category by its human-readable name, using either the navigation
   * tabs or the home hero tiles (whichever exposes the link).
   *
   * @param categoryName - Display name, e.g. "Men's Outerwear".
   */
  async clickCategory(categoryName: string): Promise<void> {
    const slug = testData.categorySlugs[categoryName];
    const link = this.page
      .locator(`shop-app >> a[href="/list/${slug}"]`)
      .first();
    await link.click();
    await this.page.waitForURL(`**/list/${slug}`);
  }

  /**
   * Returns the current cart badge count as a string (e.g. "1").
   * Returns "0" when the badge is not present (empty cart).
   */
  async getCartCount(): Promise<string> {
    if ((await this.cartBadge.count()) === 0) {
      return '0';
    }
    const text = (await this.cartBadge.first().textContent())?.trim();
    return text && text.length > 0 ? text : '0';
  }

  /**
   * Clicks the cart icon in the header and waits for the cart route to load.
   */
  async navigateToCart(): Promise<void> {
    // The header is not sticky on every view, so scroll to the top to bring the
    // cart icon back into the viewport before clicking it.
    await this.page.evaluate(() => window.scrollTo(0, 0));
    await this.cartButton.click();
    await this.page.waitForURL('**/cart');
  }

  /**
   * Returns the cart button locator so other flows can assert its visibility
   * from any page (the header is global across the SPA).
   */
  cartIcon(): Locator {
    return this.cartButton;
  }
}
