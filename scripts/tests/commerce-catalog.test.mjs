import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('generated commerce catalog contains only authoritative checkout fields', () => {
  const products = JSON.parse(
    readFileSync('data/storefront/commerce-catalog.json', 'utf8')
  );

  assert.equal(products.length, 131);
  assert.equal(products.find((product) => product.id === 'pearl-drop-huggies').variants[0].price, 87);
  assert.equal(
    products.find((product) => product.id === 'kayvora-emerald-green-cz-pear-drop-earrings-001')
      .variants[0].price,
    43
  );

  for (const product of products) {
    assert.deepEqual(
      Object.keys(product).sort(),
      ['currency', 'id', 'image', 'inventoryStatus', 'title', 'variants'].sort()
    );
    for (const variant of product.variants) {
      assert.deepEqual(
        Object.keys(variant).sort(),
        ['id', 'price', 'selectedOptions', 'sku'].sort()
      );
    }
  }

  const serialized = JSON.stringify(products).toLowerCase();
  for (const forbidden of ['sourceurl', 'sourcedomain', 'internalnotes', 'marketplace']) {
    assert.equal(serialized.includes(forbidden), false);
  }
});
