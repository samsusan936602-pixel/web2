# Shopify Product Export Design

## Goal

Export all 125 curated KAYVORA products to a Shopify-compatible CSV that can
be imported and published immediately.

## Source and scope

- Source catalog: `data/storefront/imported-products.json`.
- Images: public URLs constructed from `https://orscmakeyon.com` and each
  product's existing local catalog image path.
- Categories remain within the existing five public groups: Earrings,
  Necklaces, Rings, Bracelets, and Pearls.
- The export must never include source URLs, marketplace data, audit fields, or
  internal notes.

## CSV behavior

- Create one Shopify product row for each catalog item.
- Use the catalog slug as `Handle`, preserve title, SKU, and USD price, and set
  `Published` to `TRUE` and `Status` to `active`.
- Use a `Default Title` variant for each item. Existing one-value `Style` and
  `Metal tone` fields are not purchasing choices and must not become customer
  facing Shopify variant selectors.
- Build `Body (HTML)` from safe public data: description, material, dimensions
  when available, care, shipping note, and return note.
- Set both `Type` and the permitted `Collection` column to the existing public
  category. Use Shopify's broad `Apparel & Accessories > Jewelry` category for
  classification.
- Do not track inventory at import time. This prevents missing quantities from
  inadvertently making products unavailable while retaining the product SKU.
- Include image URL, first-image position, and alt text. All images are served
  from the approved public domain.
- Preserve SEO title and description after applying Shopify length limits.

## Validation

- Verify 125 distinct handles and non-empty unique SKUs.
- Verify every image URL resolves from an existing local public asset and uses
  HTTPS on the approved hostname.
- Verify output columns are Shopify-compatible, the CSV is UTF-8, products are
  active, and no restricted internal/source field name or source domain appears.
