import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CURRENT_PRODUCT_CATEGORIES, slugify } from './import-rules.mjs';

const CATEGORY_CONFIG = {
  Earrings: {
    prefix: 'MS-ER',
    option: { name: 'Metal tone', values: ['Gold', 'Silver'] },
    titles: ['Pearl Huggie Earrings', 'CZ Stud Earrings', 'Twist Hoop Earrings', 'Drop Earrings', 'Pave Ear Climbers'],
    materials: ['Gold-plated stainless steel, cultured freshwater pearls', 'Gold-plated stainless steel, cubic zirconia'],
    basePrice: 34
  },
  Necklaces: {
    prefix: 'MS-NK',
    option: { name: 'Length', values: ['16 in', '18 in'] },
    titles: ['Paperclip Chain Necklace', 'Pearl Pendant Necklace', 'CZ Station Necklace', 'Layering Chain Necklace', 'Mini Charm Necklace'],
    materials: ['Gold-plated stainless steel', 'Gold-plated stainless steel, cultured freshwater pearls', 'Gold-plated stainless steel, cubic zirconia'],
    basePrice: 42
  },
  Rings: {
    prefix: 'MS-RG',
    option: { name: 'Size', values: ['6', '7', '8'] },
    titles: ['Stacking Ring', 'Pearl Accent Ring', 'CZ Band Ring', 'Dome Ring', 'Open Wrap Ring'],
    materials: ['Gold-plated stainless steel', 'Gold-plated stainless steel, cubic zirconia', 'Gold-plated stainless steel, cultured freshwater pearl'],
    basePrice: 30
  },
  Bracelets: {
    prefix: 'MS-BR',
    option: { name: 'Metal tone', values: ['Gold', 'Silver'] },
    titles: ['Chain Bracelet', 'Pearl Station Bracelet', 'CZ Tennis Bracelet', 'Paperclip Bracelet', 'Layering Bracelet'],
    materials: ['Gold-plated stainless steel', 'Gold-plated stainless steel, cultured freshwater pearls', 'Gold-plated stainless steel, cubic zirconia'],
    basePrice: 36
  },
  Pearls: {
    prefix: 'MS-PR',
    option: { name: 'Style', values: ['Earrings', 'Necklace', 'Bracelet'] },
    titles: ['Freshwater Pearl Drop', 'Pearl Station Chain', 'Pearl Huggie Set', 'Pearl Layering Piece', 'Pearl Gift Set'],
    materials: ['Gold-plated stainless steel, cultured freshwater pearls'],
    basePrice: 44
  }
};

const IMAGE_POSITIONS = ['0% 0%', '50% 0%', '100% 0%', '0% 100%', '50% 100%', '100% 100%'];
const LOOKBOOK_POSITIONS = ['0% center', '25% center', '50% center', '75% center', '100% center'];
const DESCRIPTORS = ['Everyday', 'Luna', 'Sol', 'Marina', 'Petite', 'Radiant', 'Soft Glow', 'Dawn', 'Aurelia', 'Celeste'];

function galleryFor(title, index) {
  const imagePosition = IMAGE_POSITIONS[index % IMAGE_POSITIONS.length];
  const lookbookPosition = LOOKBOOK_POSITIONS[index % LOOKBOOK_POSITIONS.length];
  return [
    {
      src: '/images/products-contact.png',
      alt: `${title} product view`,
      imagePosition,
      backgroundSize: '300% 200%'
    },
    {
      src: '/images/lookbook-contact.png',
      alt: `${title} styled view`,
      imagePosition: lookbookPosition,
      backgroundSize: '500% 100%'
    },
    {
      src: '/images/products-contact.png',
      alt: `${title} material detail`,
      imagePosition,
      backgroundSize: '300% 200%'
    }
  ];
}

function buildProduct(category, index) {
  const config = CATEGORY_CONFIG[category];
  const descriptor = DESCRIPTORS[index % DESCRIPTORS.length];
  const titleBase = config.titles[index % config.titles.length];
  const title = `${descriptor} ${titleBase} ${String(index + 1).padStart(2, '0')}`;
  const slug = slugify(title);
  const price = config.basePrice + (index % 5) * 4;
  const imagePosition = IMAGE_POSITIONS[index % IMAGE_POSITIONS.length];
  const option = config.option;
  const material = config.materials[index % config.materials.length];
  const shortCode = `${config.prefix}-${String(index + 1).padStart(3, '0')}`;

  return {
    id: slug,
    slug,
    title,
    category,
    price,
    currency: 'USD',
    image: '/images/products-contact.png',
    imagePosition,
    description: `${title} is selected for the KAYVORA assortment with a light profile, polished finish, and easy styling for daily layers or gifting.`,
    gallery: galleryFor(title, index),
    badges: index % 3 === 0 ? ['Gift ready', 'New edit'] : ['Everyday edit'],
    material,
    care: 'Wipe dry after wear and store away from perfume, chlorine, salt water, and prolonged moisture.',
    shippingNote: 'Prepared for trackable shipping after order confirmation.',
    returnNote: 'Eligible unworn items may be returned within 30 days with original packaging.',
    inventoryStatus: 'review_pending',
    sourceReviewStatus: 'approved_import',
    materialNotes: 'Material details should be confirmed against source documentation before launch.',
    seoTitle: `${title} | KAYVORA`,
    seoDescription: `${title} from KAYVORA, styled for lightweight daily jewelry layering.`,
    options: [option],
    variants: option.values.map((value, variantIndex) => ({
      id: `var-${slug}-${variantIndex + 1}`,
      sku: `${shortCode}-${slugify(value).toUpperCase()}`,
      price: price + (option.name === 'Length' || option.name === 'Size' ? variantIndex * 4 : 0),
      selectedOptions: { [option.name]: value }
    })),
    tags: [
      'imported',
      category === 'Pearls' || material.toLowerCase().includes('pearl') ? 'pearls' : 'everyday',
      index % 4 === 0 ? 'best-sellers' : 'new'
    ]
  };
}

export function generatePublicSeedProducts(perCategory = 25) {
  return CURRENT_PRODUCT_CATEGORIES.flatMap((category) =>
    Array.from({ length: perCategory }, (_, index) => buildProduct(category, index))
  );
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const outputPath = process.argv[2] || 'data/storefront/imported-products.json';
  const products = generatePublicSeedProducts(25);
  mkdirSync(outputPath.replace(/[\\/][^\\/]+$/, ''), { recursive: true });
  writeFileSync(outputPath, `${JSON.stringify(products, null, 2)}\n`);
  console.log(`Generated ${products.length} public imported product(s) at ${outputPath}`);
}
