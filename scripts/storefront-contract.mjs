import { existsSync, readFileSync } from 'node:fs';

export const PREMIUM_PRICE_LIFT_USD = 35;
export const PROMOTIONAL_PRICE_OVERRIDES_USD = {
  'kayvora-rhodium-aqua-blue-petite-royal-oval-earrings-024': 6.99
};

const seedProducts = [
  {
    id: 'pearl-drop-huggies',
    title: 'Pearl Drop Huggies',
    category: 'Earrings',
    price: 52,
    currency: 'USD',
    image: '/images/products-contact.png',
    material: 'Gold-plated stainless steel, cultured freshwater pearls',
    options: [
      { name: 'Metal tone', values: ['Gold', 'Silver'] }
    ],
    variants: [
      {
        id: 'var-pearl-huggies-gold',
        sku: 'MS-ER-PDH-GD',
        price: 52,
        selectedOptions: { 'Metal tone': 'Gold' }
      },
      {
        id: 'var-pearl-huggies-silver',
        sku: 'MS-ER-PDH-SV',
        price: 52,
        selectedOptions: { 'Metal tone': 'Silver' }
      }
    ]
  },
  {
    id: 'starburst-studs',
    title: 'Starburst CZ Studs',
    category: 'Earrings',
    price: 38,
    currency: 'USD',
    image: '/images/products-contact.png',
    material: 'Gold-plated stainless steel, cubic zirconia',
    options: [{ name: 'Metal tone', values: ['Gold'] }],
    variants: [{ id: 'var-starburst-gold', sku: 'MS-ER-SBS-GD', price: 38, selectedOptions: { 'Metal tone': 'Gold' } }]
  },
  {
    id: 'twist-mini-hoops',
    title: 'Twist Mini Hoops',
    category: 'Earrings',
    price: 44,
    currency: 'USD',
    image: '/images/products-contact.png',
    material: 'Gold-plated stainless steel',
    options: [{ name: 'Metal tone', values: ['Gold'] }],
    variants: [{ id: 'var-twist-hoops-gold', sku: 'MS-ER-TMH-GD', price: 44, selectedOptions: { 'Metal tone': 'Gold' } }]
  },
  {
    id: 'bezel-cz-studs',
    title: 'Bezel CZ Studs',
    category: 'Earrings',
    price: 34,
    currency: 'USD',
    image: '/images/products-contact.png',
    material: 'Gold-plated stainless steel, cubic zirconia',
    options: [{ name: 'Metal tone', values: ['Gold', 'Silver'] }],
    variants: [{ id: 'var-bezel-gold', sku: 'MS-ER-BCZ-GD', price: 34, selectedOptions: { 'Metal tone': 'Gold' } }]
  },
  {
    id: 'link-drop-earrings',
    title: 'Link Drop Earrings',
    category: 'Earrings',
    price: 46,
    currency: 'USD',
    image: '/images/products-contact.png',
    material: 'Gold-plated stainless steel, cubic zirconia',
    options: [{ name: 'Metal tone', values: ['Gold'] }],
    variants: [{ id: 'var-link-drop-gold', sku: 'MS-ER-LDE-GD', price: 46, selectedOptions: { 'Metal tone': 'Gold' } }]
  },
  {
    id: 'petite-paperclip-chain',
    title: 'Petite Paperclip Chain',
    category: 'Necklaces',
    price: 44,
    currency: 'USD',
    image: '/images/products-contact.png',
    material: 'Gold-plated stainless steel',
    options: [{ name: 'Length', values: ['16 in', '18 in'] }],
    variants: [
      { id: 'var-paperclip-16', sku: 'MS-NK-PPC-16', price: 44, selectedOptions: { Length: '16 in' } },
      { id: 'var-paperclip-18', sku: 'MS-NK-PPC-18', price: 48, selectedOptions: { Length: '18 in' } }
    ]
  }
];

const importedProducts = existsSync('data/storefront/imported-products.json')
  ? JSON.parse(readFileSync('data/storefront/imported-products.json', 'utf8'))
  : [];

function applyPremiumPricing(product) {
  const promotionalPrice = PROMOTIONAL_PRICE_OVERRIDES_USD[product.id];
  if (typeof promotionalPrice === 'number') {
    return {
      ...product,
      price: promotionalPrice,
      variants: product.variants.map((variant) => ({
        ...variant,
        price: promotionalPrice
      }))
    };
  }

  return {
    ...product,
    price: product.price + PREMIUM_PRICE_LIFT_USD,
    variants: product.variants.map((variant) => ({
      ...variant,
      price: variant.price + PREMIUM_PRICE_LIFT_USD
    }))
  };
}

const products = [...seedProducts, ...importedProducts].map(applyPremiumPricing);

export function getPublicProducts() {
  return products.map(({ sourceUrl: _sourceUrl, ...product }) => product);
}

export function buildCartPayload(product, variantId, quantity) {
  const variant = product.variants.find((item) => item.id === variantId);
  if (!variant) throw new Error(`Unknown variant: ${variantId}`);
  return {
    productId: product.id,
    variantId: variant.id,
    sku: variant.sku,
    title: product.title,
    quantity,
    unitPrice: variant.price,
    currency: product.currency,
    image: product.image,
    selectedOptions: variant.selectedOptions
  };
}

export function requiredFooterPolicySlugs() {
  return [
    'shipping',
    'returns',
    'privacy',
    'terms',
    'accessibility',
    'prop-65',
    'do-not-sell-share',
    'material-disclosures',
    'care-guide'
  ];
}
