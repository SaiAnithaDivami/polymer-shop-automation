/**
 * Centralized test data for the Polymer Shop automation suite.
 *
 * The Polymer Shop app routes categories by slug (e.g. `mens_outerwear`)
 * while displaying human-readable headings (e.g. "Men's Outerwear").
 * Both forms are captured here so page objects can map between them.
 */
export const testData = {
  categories: {
    mensOuterwear: "Men's Outerwear",
    ladiesOuterwear: 'Ladies Outerwear',
    mensTShirts: "Men's T-Shirts",
    ladiesTShirts: 'Ladies T-Shirts',
  },

  /**
   * URL slugs used by the SPA router for each category.
   * Maps display name -> route slug used in /list/:slug and /detail/:slug/...
   */
  categorySlugs: {
    "Men's Outerwear": 'mens_outerwear',
    'Ladies Outerwear': 'ladies_outerwear',
    "Men's T-Shirts": 'mens_tshirts',
    'Ladies T-Shirts': 'ladies_tshirts',
  } as Record<string, string>,

  products: {
    mensJacket: 'Anvil Knitwear - Gallery Cardigan', // example product in Men's Outerwear
    ladiesJacket: 'Cactus League Cardigan', // example in Ladies Outerwear
  },

  checkout: {
    valid: {
      name: 'Jane Doe',
      address: '123 Main Street, Springfield, IL 62701',
      email: 'jane.doe@example.com',
      cardNumber: '4111111111111111',
      cardExpiry: '12/26',
      cardCVV: '123',
    },
    invalid: {
      emptyName: '',
      invalidCard: '0000000000000000',
      expiredCard: '01/20',
    },
  },

  sizes: ['XS', 'S', 'M', 'L', 'XL'],
};
