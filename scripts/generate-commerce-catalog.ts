import { writeFile } from 'node:fs/promises';
import { products } from '../src/lib/catalog';

const commerceCatalog = products.map((product) => ({
  id: product.id,
  title: product.title,
  currency: product.currency,
  image: product.image,
  inventoryStatus: product.inventoryStatus || 'in_stock',
  variants: product.variants.map((variant) => ({
    id: variant.id,
    sku: variant.sku,
    price: variant.price,
    selectedOptions: variant.selectedOptions
  }))
}));

async function main() {
  const target = new URL('../data/storefront/commerce-catalog.json', import.meta.url);
  await writeFile(target, `${JSON.stringify(commerceCatalog, null, 2)}\n`, 'utf8');
  console.log(`Generated ${commerceCatalog.length} commerce catalog products.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
