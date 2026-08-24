import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { assertCurrentCategory, stripInternalSourceFields } from './import-rules.mjs';

function validateReviewedProduct(product) {
  if (product.status !== 'approved') throw new Error(`${product.sku || product.title} is not approved for public import.`);
  assertCurrentCategory(product.category);
  if (!product.gallery || product.gallery.length < 2) throw new Error(`${product.sku || product.title} needs at least 2 clean gallery images.`);
  if (!product.options || product.options.length === 0) throw new Error(`${product.sku || product.title} needs shopper-facing options.`);
  if (!product.variants || product.variants.length === 0) throw new Error(`${product.sku || product.title} needs variants.`);
}

export function buildPublicImportProducts(reviewedProducts) {
  return reviewedProducts.map((product) => {
    validateReviewedProduct(product);
    return stripInternalSourceFields({
      id: product.slug,
      slug: product.slug,
      title: product.title,
      category: assertCurrentCategory(product.category),
      price: product.price,
      currency: product.currency || 'USD',
      image: product.image || product.gallery[0].src,
      imagePosition: product.imagePosition || product.gallery[0].imagePosition || 'center',
      description: product.description || product.title,
      gallery: product.gallery,
      badges: product.badges || [],
      material: product.material,
      care: product.care,
      shippingNote: product.shippingNote,
      returnNote: product.returnNote,
      options: product.options,
      variants: product.variants,
      tags: product.tags || []
    });
  });
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}`) {
  const inputPath = process.argv[2] || 'data/import/reviewed-products.json';
  const outputPath = process.argv[3] || 'data/storefront/imported-products.json';
  const reviewedProducts = JSON.parse(readFileSync(inputPath, 'utf8'));
  const publicProducts = buildPublicImportProducts(reviewedProducts);
  mkdirSync(outputPath.replace(/[\\/][^\\/]+$/, ''), { recursive: true });
  writeFileSync(outputPath, `${JSON.stringify(publicProducts, null, 2)}\n`);
  console.log(`Imported ${publicProducts.length} product(s) into ${outputPath}`);
}
