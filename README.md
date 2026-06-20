# Polymer Shop Automation

An industry-standard end-to-end test automation suite for the
[Polymer Shop](https://shop.polymer-project.org/) demo e-commerce application,
built with **Playwright + TypeScript** using the **Page Object Model (POM)** pattern.

The Polymer Shop is a Progressive Web App built on Web Components, so its DOM is
distributed across **open Shadow Roots**. All page objects use Playwright shadow-piercing
selectors (the `>>` combinator) to reliably reach elements inside those shadow roots.

---

## 1. Project Description

This suite validates the core user journeys of the Polymer Shop storefront:

- Browsing categories (Men's / Ladies Outerwear & T-Shirts)
- Viewing product detail pages
- Adding / removing items from the cart
- Cart persistence, totals and badge counts
- The full end-to-end checkout flow, including form validation

Tests are organized into three layers — **Smoke**, **Sanity**, and **Regression** —
each tagged so they can be filtered and run independently.

---

## 2. Prerequisites

| Requirement | Version          |
|-------------|------------------|
| Node.js     | 18.x or higher   |
| npm         | 9.x or higher    |

---

## 3. Installation

```bash
# 1. Install project dependencies
npm install

# 2. Install the Playwright Chromium browser
npx playwright install chromium
```

> **CI note:** the GitHub Actions workflow uses `npm ci`, which requires a committed
> `package-lock.json`. Run `npm install` once locally and commit the generated lockfile.

---

## 4. How to Run the Tests

| Command                    | What it runs                          |
|----------------------------|---------------------------------------|
| `npm test`                 | The entire suite (all tags)           |
| `npm run test:smoke`       | Smoke tests only (`@smoke`)           |
| `npm run test:sanity`      | Sanity tests only (`@sanity`)         |
| `npm run test:regression`  | Regression tests only (`@regression`) |

Tags are filtered with Playwright's `--grep`. You can combine filters directly too:

```bash
# Run a single test case by its ID
npx playwright test --grep "SN-005"

# Run smoke + sanity together
npx playwright test --grep "@smoke|@sanity"

# Run headed for debugging
npx playwright test --headed

# Open the interactive UI mode
npx playwright test --ui
```

---

## 5. Viewing the HTML Report

After any run, an HTML report is generated into `./test-report`.

```bash
npm run report
```

This opens the last report (`playwright show-report test-report`). Screenshots
(on failure), videos (retained on failure), and traces (on first retry) are
embedded in the report for failed tests.

---

## 6. Folder Structure

```
polymer-shop-automation/
├── package.json                  # Scripts & dependencies
├── playwright.config.ts          # Playwright configuration (Chromium, reporters, baseURL)
├── tsconfig.json                 # TypeScript compiler config
├── README.md                     # This file
├── .github/
│   └── workflows/
│       └── playwright.yml         # CI: runs the suite + uploads the report artifact
├── test-data/
│   └── testData.ts               # Centralized, typed test data (categories, products, checkout)
├── pages/                        # Page Object Model classes (one per page/view)
│   ├── HomePage.ts
│   ├── CategoryListPage.ts
│   ├── ProductDetailPage.ts
│   ├── CartPage.ts
│   └── CheckoutPage.ts
├── tests/
│   ├── smoke/
│   │   └── smoke.spec.ts          # @smoke — app & page availability
│   ├── sanity/
│   │   └── sanity.spec.ts         # @sanity — critical business flows
│   └── regression/
│       ├── navigation.spec.ts     # @regression — routing & history
│       ├── cart.spec.ts           # @regression — cart behaviour
│       └── checkout.spec.ts       # @regression — checkout & validation
└── test-report/                  # Generated HTML report (do not edit by hand)
```

**Design principles**

- **One class per page** — locators are `private` properties; tests only call clean,
  JSDoc-documented public methods. No raw locators leak into specs.
- **Shadow DOM piercing** — every locator hops shadow boundaries with `>>`.
- **No hardcoded waits** — synchronization uses `expect(...).toBeVisible()`,
  `waitForURL()`, and web-first assertions instead of `waitForTimeout`.
- **Test isolation** — each test sets up its own preconditions via `beforeEach`
  and can run independently and in parallel.
- **Full type safety** — no use of `any`; checkout data flows through the typed
  `CheckoutData` interface.

---

## 7. Test Classification

| Layer          | Tag           | What it covers                                                                 | When to run                         |
|----------------|---------------|-------------------------------------------------------------------------------|-------------------------------------|
| **Smoke**      | `@smoke`      | Is the app up? Do the five core pages (Home, Category, Product, Cart, Checkout) load? | Before every deployment / first gate |
| **Sanity**     | `@sanity`     | Do critical business flows work end-to-end (browse → product → add to cart → checkout)? | After every build                   |
| **Regression** | `@regression` | Deep coverage of Navigation, Cart, and Checkout, including edge cases & validation. | Before every release / nightly      |

### Test Inventory

**Smoke (`tests/smoke/smoke.spec.ts`)**

| TC ID  | Test                              |
|--------|-----------------------------------|
| SM-001 | App loads and displays home page  |
| SM-002 | Category list page loads          |
| SM-003 | Product detail page loads         |
| SM-004 | Cart page loads                   |
| SM-005 | Checkout page loads               |

**Sanity (`tests/sanity/sanity.spec.ts`)**

| TC ID  | Test                                 |
|--------|--------------------------------------|
| SN-001 | Navigate from home to a category     |
| SN-002 | Navigate from category to product    |
| SN-003 | Add product to cart                  |
| SN-004 | View cart with item                  |
| SN-005 | Complete end-to-end checkout         |

**Regression — Navigation (`tests/regression/navigation.spec.ts`)**

| TC ID  | Test                                          |
|--------|-----------------------------------------------|
| RN-001 | All four category tabs navigate correctly     |
| RN-002 | Home page hero tiles are clickable            |
| RN-003 | Browser back navigation works                 |
| RN-004 | Cart icon in header always accessible         |
| RN-005 | Direct URL navigation to category works       |
| RN-006 | Page title updates on navigation              |

**Regression — Cart (`tests/regression/cart.spec.ts`)**

| TC ID  | Test                                  |
|--------|---------------------------------------|
| RC-001 | Cart is empty by default              |
| RC-002 | Add single item to cart               |
| RC-003 | Add multiple different items to cart  |
| RC-004 | Cart persists across page navigation  |
| RC-005 | Remove item from cart                 |
| RC-006 | Cart total reflects item prices       |
| RC-007 | Cart badge count increments correctly |

**Regression — Checkout (`tests/regression/checkout.spec.ts`)**

| TC ID   | Test                                          |
|---------|-----------------------------------------------|
| RCO-001 | Successful checkout with valid data           |
| RCO-002 | Checkout form is empty by default             |
| RCO-003 | Empty name field shows validation error       |
| RCO-004 | Invalid card number shows error               |
| RCO-005 | Expired card shows error                      |
| RCO-006 | All fields are required                       |
| RCO-007 | Checkout button in cart navigates to checkout |

---

## 8. Configuration Highlights (`playwright.config.ts`)

| Setting          | Value                                                      |
|------------------|-----------------------------------------------------------|
| `baseURL`        | `https://shop.polymer-project.org`                        |
| `testDir`        | `./tests`                                                 |
| `timeout`        | `30000` ms                                                |
| `retries`        | `1` on CI, `0` locally                                    |
| `reporter`       | HTML (`test-report`) + `list`                             |
| `screenshot`     | `only-on-failure`                                         |
| `video`          | `retain-on-failure`                                       |
| `trace`          | `on-first-retry`                                          |
| `browser`        | Chromium only                                             |
| `fullyParallel`  | `true`                                                    |

---

## 9. Notes on the Shop's Shadow DOM

Because the app is built with Polymer Web Components, locators chain across shadow
boundaries, e.g.:

```typescript
page.locator('shop-app >> shop-list >> shop-list-item');
page.locator('shop-app >> shop-cart-button >> .cart-badge');
```

The checkout form is mocked (no real payment is processed) and uses native HTML5
form validation; the `CheckoutPage` asserts validation via each input's
`checkValidity()` / `validationMessage`.
