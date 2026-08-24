# Jewelry Product Import Pipeline

This pipeline is for controlled KAYVORA jewelry product sourcing, review, and catalog import. It is not a general web crawler.

## Non-Negotiable Category Rule

Imported products must use the current public `ProductCategory` values only:

- `Earrings`
- `Necklaces`
- `Rings`
- `Bracelets`
- `Pearls`

If a product arrives as `Charms`, `Anklets`, `Brooches`, `Accessories`, a misspelled value, or any category not in `src/lib/types.ts`, the importer must reject it. Do not invent, infer, or silently add categories during import.

## Allowed Sources

- Source pages or feeds that the store owner is authorized to use.
- Manually supplied product URLs from approved vendors.
- Open-license datasets or feeds whose license permits commercial storefront use.
- User-owned product photography, descriptions, and partner documentation.

## Forbidden Sources

- Sites whose robots.txt, ToS, or technical controls forbid collection.
- Competitor product pages or images without permission.
- Marketplace or brand images with unclear rights.
- Any source that cannot preserve internal audit fields such as `sourceUrl`, `sourceDomain`, `licenseStatus`, and `permissionStatus`.

## Data Flow

1. `jewelry:api-tasks` prepares API/feed collection tasks for AliExpress, Amazon, Shopee, and other configured marketplaces.
2. `jewelry:discover` queues manual URLs from allowlisted domains only when API/feed access is unavailable.
3. `jewelry:extract` creates raw product shells for API, feed, manual, or authorized-source details.
4. `jewelry:normalize` creates review candidates and rejects unsafe records.
5. `jewelry:review` allows only manually approved, current-category products through.
6. `jewelry:import` writes public products with source audit fields stripped.

Internal review records may keep source fields. Public catalog records must not expose source links or source domains.

## Marketplace API Collection

Marketplace collection must use API, feed, or authorized manual URL modes. Direct page scraping is not an accepted import mode.

- AliExpress: `affiliate_api`, `open_api`, `seller_feed`, or `manual_authorized_url`
- Amazon: `product_advertising_api`, `creators_api`, `selling_partner_api`, `seller_feed`, or `manual_authorized_url`
- Shopee: `open_platform`, `seller_feed`, or `manual_authorized_url`

The first sourcing target is at least 25 approved products per current category: 125 approved products total across `Earrings`, `Necklaces`, `Rings`, `Bracelets`, and `Pearls`.

Required environment variables before live API collection:

- AliExpress: `ALIEXPRESS_APP_KEY`, `ALIEXPRESS_APP_SECRET`
- Amazon: `AMAZON_ACCESS_KEY`, `AMAZON_SECRET_KEY`, `AMAZON_PARTNER_TAG`
- Shopee: `SHOPEE_PARTNER_ID`, `SHOPEE_PARTNER_KEY`

Without credentials, the collector writes task plans with `needs_credentials`; it must not pretend products were fetched.

## Image Quality Rules

Each imported product needs at least 2 clean gallery images before public import. Reject or flag images that are:

- watermarked or platform-branded
- measurement charts or size charts
- below the minimum resolution threshold
- duplicated by URL or content hash
- visibly blurry, low quality, or not centered on the sellable item
- competitor-branded or not licensed for storefront use

Uncertain images stay in review; they are not automatically imported.

## SKU, Options, And Specs

Shopper options must be real customer choices only:

- `Metal tone`
- `Length`
- `Size`
- `Stone color`
- `Set count`
- `Closure type`

Specifications such as material notes, dimensions, closure type, stone type, plating type, and package includes belong in product details, not option controls unless the customer can actually choose them.

For size, length, or set-count variants, larger or higher-count variants must not be cheaper than smaller variants unless a human explicitly documents the pricing reason before approval.

## Current Commands

```powershell
npm run jewelry:api-tasks
npm run jewelry:discover -- --allowlist source.example --urls https://source.example/products/pearl-hoops --category Earrings
npm run jewelry:extract
npm run jewelry:normalize
npm run jewelry:review
npm run jewelry:import
```

Run after each pipeline change:

```powershell
npm test
npm run test:storefront
npm run test:aliexpress
npm run typecheck
npm run build
```

