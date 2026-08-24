import type { Product, ProductCategory } from './types';

export type CategoryLandingSlug = 'earrings' | 'necklaces' | 'rings' | 'bracelets' | 'pearls' | 'best-sellers';

export type CategoryLanding = {
  slug: CategoryLandingSlug;
  label: string;
  eyebrow: string;
  title: string;
  description: string;
  editorial: string;
  productCategory?: ProductCategory;
  filterTag?: string;
  materials: string[];
  styleNotes: string[];
  heroProductIndex: number;
  relatedSlugs: CategoryLandingSlug[];
};

export const categoryLandings: CategoryLanding[] = [
  {
    slug: 'earrings',
    label: 'Earrings',
    eyebrow: 'Light-catching essentials',
    title: 'Earrings for every close-up',
    description: 'From pearl drops to low-profile studs, this edit frames the face with polish that still feels effortless.',
    editorial: 'Start with the silhouette: huggies for everyday shine, studs for quiet sparkle, and drops when the neckline needs movement.',
    productCategory: 'Earrings',
    materials: ['Gold-plated stainless steel', 'Cubic zirconia', 'Freshwater pearls'],
    styleNotes: ['Face-framing shine', 'Giftable pairs', 'Low-profile settings'],
    heroProductIndex: 0,
    relatedSlugs: ['necklaces', 'pearls', 'best-sellers']
  },
  {
    slug: 'necklaces',
    label: 'Necklaces',
    eyebrow: 'Layered neckline pieces',
    title: 'Necklaces made to stack softly',
    description: 'Fine chains, pearl details, and easy lengths designed to sit cleanly with open collars, knits, and evening necklines.',
    editorial: 'Choose a base chain first, then add pearl or cubic-zirconia detail when you want the stack to catch more light.',
    productCategory: 'Necklaces',
    materials: ['Gold-tone plating', 'Stainless steel', 'Pearl accents'],
    styleNotes: ['Layering base', 'Adjustable lengths', 'Solo shine'],
    heroProductIndex: 1,
    relatedSlugs: ['earrings', 'bracelets', 'best-sellers']
  },
  {
    slug: 'rings',
    label: 'Rings',
    eyebrow: 'Stackable shine',
    title: 'Rings with a polished hand feel',
    description: 'Slim bands, pearl accents, and crystal detail for stacks that look considered without becoming too precious.',
    editorial: 'Mix one statement shape with quieter bands and leave a little negative space so each piece still reads clearly.',
    productCategory: 'Rings',
    materials: ['Gold-plated stainless steel', 'Cubic zirconia', 'Pearl accents'],
    styleNotes: ['Stack friendly', 'Soft statement', 'Everyday polish'],
    heroProductIndex: 2,
    relatedSlugs: ['bracelets', 'pearls', 'best-sellers']
  },
  {
    slug: 'bracelets',
    label: 'Bracelets',
    eyebrow: 'Wrist stacks',
    title: 'Bracelets that finish the look',
    description: 'Clean links, pearl touches, and easy-wear shine for pieces that sit well with watches, sleeves, and evening styling.',
    editorial: 'Use a bracelet as the final punctuation: one chain for restraint, two textures when the rest of the outfit is simple.',
    productCategory: 'Bracelets',
    materials: ['Gold-tone plating', 'Stainless steel', 'Pearls'],
    styleNotes: ['Soft movement', 'Layered wrists', 'Gift-ready shine'],
    heroProductIndex: 3,
    relatedSlugs: ['rings', 'necklaces', 'best-sellers']
  },
  {
    slug: 'pearls',
    label: 'Pearls',
    eyebrow: 'Luminous texture',
    title: 'Pearls with modern restraint',
    description: 'Freshwater pearl details balanced with clean metalwork for softness, glow, and a little natural variation.',
    editorial: 'Pearls vary naturally in surface and shape. Let that quiet irregularity do the work against simple knits, silk, and bare skin.',
    productCategory: 'Pearls',
    materials: ['Cultured freshwater pearls', 'Gold-tone plating', 'Stainless steel'],
    styleNotes: ['Natural variation', 'Soft glow', 'Occasion ready'],
    heroProductIndex: 4,
    relatedSlugs: ['earrings', 'necklaces', 'best-sellers']
  },
  {
    slug: 'best-sellers',
    label: 'Best Sellers',
    eyebrow: 'Most-loved edit',
    title: 'The pieces customers reach for first',
    description: 'A curated entry point into the KAYVORA look: pearl accents, clean shine, and easy silhouettes from across the catalog.',
    editorial: 'Best Sellers is a storefront edit based on product tags and merchandising, not a separate public product category.',
    filterTag: 'best-sellers',
    materials: ['Pearls', 'Cubic zirconia', 'Gold-tone plating'],
    styleNotes: ['Easy gifting', 'Signature shine', 'Core edit'],
    heroProductIndex: 0,
    relatedSlugs: ['earrings', 'necklaces', 'pearls']
  }
];

export function getCategoryLanding(slug: string) {
  return categoryLandings.find((category) => category.slug === slug);
}

export function getCategoryProducts(category: CategoryLanding, products: Product[]) {
  const filtered = category.filterTag
    ? products.filter((product) => product.tags.includes(category.filterTag as string))
    : products.filter((product) => product.category === category.productCategory);

  return filtered.length > 0 ? filtered : products.slice(0, 8);
}

export function categoryPath(slug: CategoryLandingSlug | string) {
  return `/categories/${slug}`;
}
