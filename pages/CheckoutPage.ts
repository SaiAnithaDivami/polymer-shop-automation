import { Page, Locator, expect } from '@playwright/test';

/**
 * Typed shape of the data required to complete the checkout form.
 */
export interface CheckoutData {
  name: string;
  address: string;
  email: string;
  cardNumber: string;
  cardExpiry: string;
  cardCVV: string;
}

/**
 * Default shipping details used to satisfy the Polymer Shop checkout form's
 * additional required fields (phone, city, state, zip) that are not part of
 * the simplified {@link CheckoutData} contract.
 */
const SHIPPING_DEFAULTS = {
  phone: '5551234567',
  city: 'Springfield',
  state: 'IL',
  zip: '62701',
};

/**
 * Page Object for the Checkout page (`/checkout`).
 *
 * Lives inside the `shop-checkout` web component, which renders a native
 * `<form>` with HTML5-required inputs and `<select>` dropdowns for the card
 * expiry month/year. The form only appears once the cart contains an item;
 * an empty cart shows a "Your cart is empty" message instead.
 *
 * The form is mocked — submitting valid data shows a "Thank you" confirmation,
 * while invalid/empty required fields surface native HTML5 validation.
 */
export class CheckoutPage {
  private readonly page: Page;
  private readonly root = 'shop-app >> shop-checkout';

  /** The shop-checkout container (renders for both empty and filled carts). */
  private readonly container: Locator;
  /** Cardholder name input (mapped from CheckoutData.name). */
  private readonly nameInput: Locator;
  /** Shipping address input (mapped from CheckoutData.address). */
  private readonly addressInput: Locator;
  /** Account email input (mapped from CheckoutData.email). */
  private readonly emailInput: Locator;
  /** Account phone input (required by the form). */
  private readonly phoneInput: Locator;
  /** Shipping city input (required by the form). */
  private readonly cityInput: Locator;
  /** Shipping state input (required by the form). */
  private readonly stateInput: Locator;
  /** Shipping zip input (required by the form). */
  private readonly zipInput: Locator;
  /** Card number input (mapped from CheckoutData.cardNumber). */
  private readonly cardNumberInput: Locator;
  /** Card CVV input (mapped from CheckoutData.cardCVV). */
  private readonly cardCvvInput: Locator;
  /** Card expiry month dropdown. */
  private readonly cardExpMonth: Locator;
  /** Card expiry year dropdown. */
  private readonly cardExpYear: Locator;
  /** Place Order submit control. */
  private readonly placeOrderButton: Locator;
  /** Success / thank-you confirmation heading. */
  private readonly successMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.container = page.locator(this.root);
    this.nameInput = page.locator(`${this.root} >> input[name="ccName"]`);
    this.addressInput = page.locator(`${this.root} >> input[name="shipAddress"]`);
    this.emailInput = page.locator(`${this.root} >> input[name="accountEmail"]`);
    this.phoneInput = page.locator(`${this.root} >> input[name="accountPhone"]`);
    this.cityInput = page.locator(`${this.root} >> input[name="shipCity"]`);
    this.stateInput = page.locator(`${this.root} >> input[name="shipState"]`);
    this.zipInput = page.locator(`${this.root} >> input[name="shipZip"]`);
    this.cardNumberInput = page.locator(`${this.root} >> input[name="ccNumber"]`);
    this.cardCvvInput = page.locator(`${this.root} >> input[name="ccCVV"]`);
    this.cardExpMonth = page.locator(`${this.root} >> select[name="ccExpMonth"]`);
    this.cardExpYear = page.locator(`${this.root} >> select[name="ccExpYear"]`);
    this.placeOrderButton = page.locator(`${this.root} >> input[value="Place Order"]`);
    this.successMessage = page.locator(`${this.root} >> h1`, { hasText: /thank you/i });
  }

  /**
   * Navigates directly to the checkout route.
   */
  async navigateTo(): Promise<void> {
    await this.page.goto('/checkout');
    await this.page.waitForURL('**/checkout');
  }

  /**
   * Asserts the checkout view has rendered (the `shop-checkout` component is
   * visible). This holds whether the cart is empty or not.
   */
  async verifyPageLoaded(): Promise<void> {
    await expect(this.container).toBeVisible();
  }

  /**
   * Asserts the editable checkout form is present (cart has at least one item,
   * so the inputs are visible).
   */
  async verifyFormVisible(): Promise<void> {
    await expect(this.nameInput).toBeVisible();
  }

  /**
   * Asserts that the key checkout inputs are empty (the form's default state).
   */
  async verifyFormEmpty(): Promise<void> {
    await expect(this.nameInput).toHaveValue('');
    await expect(this.emailInput).toHaveValue('');
    await expect(this.addressInput).toHaveValue('');
    await expect(this.cardNumberInput).toHaveValue('');
    await expect(this.cardCvvInput).toHaveValue('');
  }

  /**
   * Fills the checkout form from a typed {@link CheckoutData} object.
   *
   * The simplified contract is mapped onto the real form fields, and the
   * additional required shipping fields (phone/city/state/zip) are populated
   * with sensible defaults so a valid submission can complete.
   *
   * @param data - The checkout values to enter.
   */
  async fillCheckoutForm(data: CheckoutData): Promise<void> {
    await this.nameInput.fill(data.name);
    await this.addressInput.fill(data.address);
    await this.emailInput.fill(data.email);
    await this.phoneInput.fill(SHIPPING_DEFAULTS.phone);
    await this.cityInput.fill(SHIPPING_DEFAULTS.city);
    await this.stateInput.fill(SHIPPING_DEFAULTS.state);
    await this.zipInput.fill(SHIPPING_DEFAULTS.zip);
    await this.cardNumberInput.fill(data.cardNumber);
    await this.cardCvvInput.fill(data.cardCVV);
    await this.selectExpiry(data.cardExpiry);
  }

  /**
   * Sets only the card number field (used by negative card-validation tests).
   */
  async setCardNumber(value: string): Promise<void> {
    await this.cardNumberInput.fill(value);
  }

  /**
   * Clicks the Place Order submit control.
   */
  async placeOrder(): Promise<void> {
    await expect(this.placeOrderButton).toBeVisible();
    await this.placeOrderButton.click();
  }

  /**
   * Asserts the order success / thank-you message is displayed.
   */
  async verifyOrderSuccess(): Promise<void> {
    await expect(this.successMessage).toBeVisible({ timeout: 15_000 });
  }

  /**
   * Asserts a validation error is shown for a given field by checking the
   * native HTML5 validity state of that field's input.
   *
   * @param field - One of: name, address, email, cardNumber, cardCVV.
   */
  async verifyValidationError(field: string): Promise<void> {
    const target = this.fieldByName(field);
    const isInvalid = await target.evaluate(
      (el: HTMLInputElement) => !el.checkValidity(),
    );
    expect(isInvalid).toBeTruthy();
  }

  /**
   * Returns the native HTML5 validation message for the first invalid field on
   * the page, or an empty string when every field is valid.
   */
  async getErrorMessage(): Promise<string> {
    const fields = [
      this.nameInput,
      this.emailInput,
      this.phoneInput,
      this.addressInput,
      this.cityInput,
      this.stateInput,
      this.zipInput,
      this.cardNumberInput,
      this.cardCvvInput,
    ];
    for (const field of fields) {
      if ((await field.count()) === 0) continue;
      const message = await field.first().evaluate(
        (el: HTMLInputElement) => el.validationMessage,
      );
      if (message && message.length > 0) {
        return message;
      }
    }
    return '';
  }

  /** Selects the card expiry month (and year when available) from "MM/YY". */
  private async selectExpiry(expiry: string): Promise<void> {
    const [month, year] = expiry.split('/').map((part) => part.trim());
    if (month) {
      await this.cardExpMonth
        .selectOption(month.padStart(2, '0'))
        .catch(() => undefined);
    }
    if (year) {
      // The demo only offers past years (2016-2020); fall back to the default
      // selected option when the requested year is not available.
      await this.cardExpYear.selectOption(`20${year}`).catch(() => undefined);
    }
  }

  /** Maps a logical field name to its input locator. */
  private fieldByName(field: string): Locator {
    switch (field.toLowerCase()) {
      case 'name':
        return this.nameInput;
      case 'address':
        return this.addressInput;
      case 'email':
        return this.emailInput;
      case 'cardnumber':
        return this.cardNumberInput;
      case 'cardcvv':
        return this.cardCvvInput;
      default:
        throw new Error(`Unknown checkout field: ${field}`);
    }
  }
}
