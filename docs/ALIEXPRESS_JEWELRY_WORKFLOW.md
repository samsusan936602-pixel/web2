# AliExpress Jewelry Import Workflow

This project keeps marketplace data out of public pages until a jewelry-specific review is complete.

## Commands

```powershell
npm run aliexpress:collect -- --urls "https://www.aliexpress.us/item/example.html" --category earrings
npm run aliexpress:normalize
npm run aliexpress:check
npm run aliexpress:import
```

Without `--urls`, `aliexpress:collect` writes keyword seed records that must be replaced with real source URLs before review.

## Review Rules

- Keep source URLs in `data/aliexpress/*`; never expose them in public product contracts.
- Remove watermarked, low-resolution, measurement-overlay, and duplicate images before import.
- Only shopper-selectable values become options: metal tone, color, ring size, length, pack size, style, or size.
- Block or rewrite unsafe claims such as `hypoallergenic`, `solid gold`, `real diamond`, and `Made in USA` unless partner documentation and legal review support them.
- Larger pack sizes or longer lengths must not be cheaper than smaller variants.

## Output

`npm run aliexpress:import` writes reviewed public records to:

```text
data/storefront/imported-products.json
```

Future service layer work can replace this file with an API response while preserving the same public product shape.

