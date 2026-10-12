## 2026-10-12 GitHub Backup And Local Cleanup

- The user authorized backup to the existing private GitHub repository and removal of the local project data, preserving deployment credentials and maintenance information.
- The user explicitly included the older sibling `D:\codex-project\web2-deploy-build` in the backup and cleanup scope.
- Repository: https://github.com/samsusan936602-pixel/web2 ; source branch: `main`.
- Full non-cache file backup: release `backup-2026-10-12` (`project-files.zip`, per-file `manifest.json`, SHA-256 checksum).
- See `docs/REMOTE_MAINTENANCE.md` for restoration, server maintenance limitations, and static deployment instructions.
- Local SSH keys remain in `C:\Users\app\.ssh`; GitHub authentication remains in the existing credential manager.
- SSH probes on this date were rejected by the Alibaba host. The documented live release was not changed or newly authenticated. Restore the correct account/key before server editing.
- Local cleanup is gated on successful push, fresh remote clone comparison, and downloaded release hash verification. No application data should remain in the local project directories afterward, only maintenance information.
# KAYVORA Next Chat Handoff

## 2026-09-02 Alibaba Cloud Migration Status

- AWS is retired. KAYVORA now has an isolated Alibaba Cloud static release at
  `/var/www/kayvora/releases/20260902165100` on `47.85.90.246`, selected by
  `/var/www/kayvora/current`.
- Do not alter the unrelated `geranoveltis.com` site, its Nginx file, or
  `geranoveltis-checkout.service`. It shares this instance and was verified
  active after the KAYVORA deployment.
- KAYVORA Stripe checkout was removed from frontend source, server source,
  package dependencies, KAYVORA Nginx CSP, and KAYVORA public proxy routes.
  Checkout retains guest cart review and displays `Payment checkout is
  temporarily unavailable.`. `/api/checkout/config` returns 404 on the
  KAYVORA host.
- Active KAYVORA source release contains no `stripe` marker. Nginx route order
  intentionally prefers `$uri.html` before a directory so `/checkout` cannot
  serve an obsolete directory page.
- Domain cutover and TLS are complete: Cloudflare A records for the apex and
  `www` now target `47.85.90.246` with proxying enabled. A Let's Encrypt
  certificate covering both hostnames is installed on the Alibaba origin and
  renews automatically. HTTP redirects to HTTPS and `www` redirects to the
  apex; public Cloudflare requests returned the new KAYVORA checkout and PDP.
- Local evidence: `output/playwright/kayvora-disabled-checkout-20260902.png`.

### ASV Preventive Precheck (2026-09-02)

- `scan.orscmakeyon.com` is a DNS-only A record to the Alibaba origin and has
  its own Let's Encrypt certificate. It serves the real KAYVORA static site,
  redirects HTTP to HTTPS, and is intended for legitimate ASV source scanning.
- SSH on `22/tcp` remains intentionally available for key-based maintenance.
  Do not remove or restrict it without preserving the agreed deployment path.
- The unrelated `makelora` Next.js service was changed from `*:3002` to
  `127.0.0.1:3002`; its original unit is backed up at
  `/root/asv-precheck-20260902/makelora.service.before-loopback` and Nginx
  proxy health was verified.
- Host firewalld has explicit IPv4 and IPv6 drop rules for `3002/tcp` and
  `3389/tcp`. Host listeners are limited to `22`, `80`, `443`, and loopback
  Node ports `3000`/`3002`.
- Do not claim ASV readiness or PCI compliance yet. A local FlClash network
  layer made direct TCP port tests unreliable. Before launching ASV, inspect
  Alibaba Cloud security-group inbound rules from its console and obtain a
  genuine independent external scan of `scan.orscmakeyon.com`.

> Next chat should read this file first. Also read `docs/LESSONS_LEARNED.md` and `D:\codex-project\LESSONS_LEARNED.md`, but note that `docs/LESSONS_LEARNED.md` currently contains mojibake/encoding damage in some Chinese sections. Treat this handoff as the freshest source of truth.

## Project Snapshot

- Workspace: `D:\codex-project\web2`
- Brand/site: KAYVORA, a premium women's jewelry DTC storefront. KAYVORA is the public DBA/storefront brand; do not show the former brand name in public policies or customer-facing copy.
- Stack: Next.js 15.5.21, React 19, TypeScript, plain CSS, lucide-react, Node test runner, Playwright.
- Local local view: `http://127.0.0.1:3001`
- Current dev server was restarted cleanly after build/cache cleanup.
- Git note: the repo has many untracked files and no reliable baseline commit. Do not use destructive commands such as `git reset --hard` or `git checkout --`.
- PowerShell note for dynamic routes: use `Get-Content -LiteralPath 'src\app\products\[slug]\page.tsx'` because `[slug]` is otherwise treated as a wildcard.

## Non-Negotiable Rules

1. Product imports must stay inside the current public categories only:
   - `Earrings`
   - `Necklaces`
   - `Rings`
   - `Bracelets`
   - `Pearls`
2. Do not invent, silently infer, or import new categories. Anything outside the current category set must be rejected or held for manual review.
3. Public catalog data must not expose source URLs, marketplace URLs, source domains, source audit fields, or internal source notes.
4. Public copy must not make unsupported claims such as:
   - `hypoallergenic`
   - `solid gold`
   - `real diamond`
   - `Made in USA`
5. Product images must not be stretched or distorted. Contact sheets require deterministic crop logic; real source single-product images must render with `object-fit: contain`.
6. Listing material swatches must show material types only. They must not display model, SKU, Size, Length, Style, Metal tone, or source category options.
7. Product detail pages may show size/length selectors, but listing cards must remain material-only.
8. If `npm run build` is run while a dev server is active, stop/restart dev afterward. Previous issue: stale `.next` chunks caused `Cannot find module './611.js'`. Safe flow: stop dev server, run build, remove `.next`, restart dev server.

## Main Commands

- `npm run dev -- -H 127.0.0.1 -p 3001`
- `npm test`
- `npm run test:storefront`
- `npm run test:aliexpress`
- `npm run typecheck`
- `npm run build`

Recommended verification after meaningful changes:

1. `npm test`
2. `npm run test:storefront`
3. `npm run test:aliexpress`
4. `npm run typecheck`
5. `npm run build`
6. Playwright visual QA for homepage and PDP desktop/mobile.

## Completed In The Latest Work

### Homepage Public Contact Details

- The homepage footer now includes a dedicated, responsive public contact band:
  - DBA name: `KAYVORA`
  - Email: `support@orscmakeyon.com`
  - Phone: `860-213-5468`
  - DBA address: `1800 Wazee St STE 301, Denver, Colorado 80202`
- The email and phone are actionable `mailto:` and `tel:` links.
- Current public static release:
  `/var/www/orscmakeyon.com/releases/20260728150221`.
- Desktop and 390px mobile production screenshots:
  - `output/playwright/footer-contact-live-desktop-20260728.png`
  - `output/playwright/footer-contact-live-mobile-20260728.png`

### Stripe Embedded Checkout Live Activation

- Public checkout is now served through Stripe embedded Checkout instead of the
  previous Authorize.Net customer-facing flow.
- Current public static release:
  `/var/www/orscmakeyon.com/releases/20260730143600`.
- Current loopback commerce service release:
  `/opt/kayvora/releases/20260730144500`.
- Production server secrets are in `/etc/kayvora/commerce.env` with mode `0600`;
  do not print or send live Stripe secret keys through chat.
- `/api/checkout/config` reports:
  - `provider: stripe`
  - `enabled: true`
  - `environment: production`
  - public publishable key present
- `/api/checkout/session` creates live Stripe Checkout Sessions with
  `cs_live_` IDs, server-authoritative catalog pricing, USD line items, U.S.
  shipping only, automatic tax enabled, and current storefront shipping rules:
  `$75` free shipping, otherwise `$6.95`.
- Stripe Adaptive Pricing is explicitly disabled per Checkout Session in
  `server/commerce/stripe-checkout.mjs`:

```js
adaptive_pricing: { enabled: false }
```

- Reason: the live embedded checkout initially displayed a CNY adaptive-currency
  selector even though KAYVORA charges only USD. The live session request now
  shows `currency=usd`, and the embedded checkout displays `US$79.95` for the
  Starburst smoke-test cart.
- Guest checkout flow was verified live:
  - product page opens without login
  - guest Add to cart writes `kayvora-cart-v1`
  - `/checkout` loads the right-side KAYVORA order summary
  - Stripe embedded Checkout mounts in-page and collects email, U.S. address,
    tax, and card information inside Stripe-controlled iframes
- Browser network evidence from the live flow:
  - `GET https://orscmakeyon.com/api/checkout/config` -> 200
  - `POST https://orscmakeyon.com/api/checkout/session` -> 200
  - `POST https://api.stripe.com/v1/payment_pages/cs_live_.../init` -> 200
  - `GET https://api.stripe.com/v1/elements/sessions?...currency=usd...amount=7995...payment_method_types[0]=card` -> 200
- Screenshot evidence:
  - `.playwright-cli/page-2026-07-30T14-50-37-157Z.png`
- Important Stripe Dashboard follow-up: even with
  `payment_method_types: ['card']`, Stripe may still show Link or bank-related
  UI controlled by the Dashboard payment method configuration. To make the
  customer UI strictly card-only, disable Link and any unwanted bank methods in
  Stripe Dashboard -> Settings -> Payment methods.
- No real card was entered during QA, so no live charge/void/refund verification
  has been performed yet.

### Authorize.Net Commerce Candidate

- The simulated checkout has been replaced locally with Authorize.Net AcceptUI
  and a separate Node commerce API.
- Implemented routes:
  - `POST /api/checkout/quote`
  - `POST /api/checkout/pay`
  - `GET /api/orders/{publicToken}`
  - `POST /api/webhooks/authorize-net`
- Server pricing comes from `data/storefront/commerce-catalog.json`; browser
  prices are ignored.
- PostgreSQL migrations, row locking, idempotency, TaxJar fallback, Brevo order
  mail, signed webhook handling, Nginx, systemd, and SSM loading are present.
- Production deployment guide: `docs/PAYMENTS_DEPLOYMENT.md`.
- Active loopback commerce release:
  `/opt/kayvora/releases/20260724132314`.
- PostgreSQL 16 is installed locally and listens only on
  `127.0.0.1:5432`; the commerce API listens only on `127.0.0.1:4320`.
- `kayvora-commerce.service` is active and uses
  `deploy/systemd/kayvora-commerce-local.service`.
- The root-only settings file is `/etc/kayvora/commerce.env` with mode `0600`.
- TaxJar is explicitly disabled for private integration; quotes record
  `tax_status=not_configured` and `$0` tax.
- Brevo sender, API key, and support-recipient settings were copied internally
  from `/etc/orscmakeyon-mail.env` into the root-only commerce environment
  without displaying secret values.
- The public static release before the footer contact update was
  `/var/www/orscmakeyon.com/releases/20260724132706`.
- Production credential helper:
  `sudo /usr/local/sbin/kayvora-set-authorize-credentials`. It hides input and
  validates credentials with Authorize.Net before updating the env file.
- Authorize.Net production credentials are currently loaded and
  `/api/checkout/config` reports `enabled: true` on loopback.
- Production webhook `KAYVORA Commerce` is active at
  `https://orscmakeyon.com/api/webhooks/authorize-net` with six transaction,
  refund, void, and fraud events.
- An official Authorize.Net ping was accepted with HTTP 200 and persisted as
  `net.authorize.payment.authcapture.created` in PostgreSQL.
- Public checkout routes remain deployed, but payment intake is paused:
  - `/etc/kayvora/commerce.env` has `CHECKOUT_ENABLED=false`
  - `/api/checkout/config` reports `enabled: false` and withholds public
    Authorize.Net configuration
  - direct quote and payment POSTs return `503 checkout_unavailable`
  - the checkout page tells customers that payment is temporarily unavailable
    and preserves their cart
  - `/api/checkout/*` and `/api/orders/*` proxy to the commerce service
  - `/api/webhooks/authorize-net` remains POST-only and signature protected
  - AcceptUI is not loaded while the kill switch is off
- Authorize.Net production diagnostics on 2026-07-24 returned `Ok`,
  `isTestMode=false`, processor `TSYS Acquiring Solutions`, market type
  `eCommerce`, USD, and Visa/Mastercard/Discover/Amex support.
- The Zen merchant portal still showed the assigned Authorize.Net terminal as
  `Inactive`. Treat end-to-end card processing as **not activated/verified**
  until Zen changes that terminal to `Active` and a minimum live transaction is
  processed and voided/refunded.
- Remaining production follow-up:
  - ask Zen/MSP to activate the assigned terminal and confirm its identifiers
    match the production Authorize.Net gateway boarding record
  - set `CHECKOUT_ENABLED=true` only after the Zen terminal reports `Active`
  - no real minimum-amount `authCaptureTransaction` has been processed/voided
  - the current Transaction Key and Signature Key were pasted into chat; the
    user elected not to rotate them, although rotation remains recommended
  - confirm the approved KAYVORA statement descriptor in a real transaction
- Deferred infrastructure and tax work:
  - RDS/SSM migration
  - TaxJar token, origin address, and nexus configuration
- Public quotes currently record `tax_status=not_configured` and `$0` tax
  because TaxJar is disabled. This is not a tax-liability determination.
- Do not send credentials through chat. Put them directly under
  `/kayvora/commerce/*` in AWS Systems Manager Parameter Store.

### Real Curated Product Import

- Imported 125 curated catalog products, at least 25 per current category.
- Public catalog file:
  - `data/storefront/imported-products.json`
- Internal audit file:
  - `data/import/curated-source-audit.json`
- Local images:
  - `public/images/catalog/curated/`
- Import script:
  - `scripts/jewelry-crawler/import-curated-products.mjs`
- Package script:
  - `npm run jewelry:import:curated`
- Public catalog is merged in:
  - `src/lib/catalog.ts`
- Tests added/updated around category lock, public catalog privacy, source audit separation, and image rendering.

### Product Image Fix

- Standalone images were previously treated like contact-sheet backgrounds and cropped badly.
- Fixed listing cards, cart thumbnails, PDP gallery, PDP thumbnails, and recommendations to render standalone standalone images with real `<img>` elements and `object-fit: contain`.
- Relevant files:
  - `src/components/StorefrontClient.tsx`
  - `src/components/ProductDetailClient.tsx`
  - `src/app/globals.css`
  - `scripts/tests/product-image-rendering.test.mjs`

### Product Grid Typography And Layout Fix

- Fixed cramped product card text layout.
- Product cards now have stable image, metadata, material-swatch, and action rows.
- Long titles are clamped and no longer overlap material text, swatches, or buttons.
- Desktop row buttons align; mobile cards use adaptive height.
- Relevant file:
  - `src/app/globals.css`

### Material-Only Listing Swatches

- Added material parsing helper:
  - `src/lib/material-options.ts`
- Listing swatches now derive only from `product.material`.
- Listing swatches no longer derive from `product.options`, so Size/Length/Style/Metal tone/model data does not leak into the listing UI.
- PDP still shows `Material`, and can also show `Size` or `Length` selectors when present.
- PDP intentionally does not show `Style`, `Metal tone`, source model, or category-like options.
- Relevant files:
  - `src/components/StorefrontClient.tsx`
  - `src/components/ProductDetailClient.tsx`
  - `src/lib/material-options.ts`
  - `scripts/tests/material-option-display.test.mjs`

### Product Detail Page Status

- PDP route exists:
  - `src/app/products/[slug]/page.tsx`
- PDP client:
  - `src/components/ProductDetailClient.tsx`
- Current PDP includes:
  - gallery
  - thumbnails
  - price/subtotal
  - material selector/display
  - size/length selector where applicable
  - quantity selector
  - add-to-cart action
  - sticky add-to-cart
  - shipping/returns/material/care accordion
  - trust promise chips
  - complete-the-look recommendations
  - review placeholder without fake ratings
- Still unavailable to a real cart service layer or checkout.

### Runtime Cache Fix

- A Next dev runtime error appeared:
  - `Cannot find module './611.js'`
- Root cause was corrupted/stale `.next` dev/build output, not page code.
- Fixed by stopping dev server, deleting `.next`, and restarting dev server.
- Important future rule: do not rely on a dev server after running `next build`; restart cleanly.

## Current Test Status

Last known successful checks:

- `npm test`: 133 tests passing
- `npm run test:storefront`: passed, 131 products and 9 policy links
- `npm run test:aliexpress`: passed
- `npm run typecheck`: passed
- `npm run build`: passed, 164 generated pages
- `npm audit --audit-level=moderate`: 0 vulnerabilities
- Playwright checks passed for:
  - homepage render health
  - PDP render health
  - source image contain rendering
  - product card spacing/alignment
  - listing material-only swatches
  - PDP material + size selector

Useful screenshots from recent QA:

- `tmp/qa/product-image-fix-desktop-1440x900.png`
- `tmp/qa/product-image-fix-mobile-390x844.png`
- `tmp/qa/product-image-fix-pdp-desktop-1440x900.png`
- `tmp/qa/product-layout-spacing-desktop-1900x900.png`
- `tmp/qa/product-layout-spacing-mobile-390x844.png`
- `tmp/qa/material-swatches-home-1440x900.png`
- `tmp/qa/material-size-selector-pdp-1440x900.png`

## Important Existing Files

- `src/lib/types.ts`: core product, variant, cart, policy types.
- `src/lib/catalog.ts`: seed products + imported products + policies + material disclosures.
- `src/lib/material-options.ts`: material text to display option parser.
- `src/components/StorefrontClient.tsx`: homepage/storefront, product grid, cart drawer.
- `src/components/ProductDetailClient.tsx`: PDP interactive UI.
- `src/app/products/[slug]/page.tsx`: product route, route parameter generation.
- `src/app/policies/[slug]/page.tsx`: policy route.
- `src/app/globals.css`: all visual styling.
- `scripts/validate-storefront.mjs`: storefront contract validation.
- `scripts/tests/*.test.mjs`: main test suite.

## What Is Still Unfinished

### P0: Core DTC Commerce Functionality

- Search button is still visual. Need real search overlay/panel.
- Filter button is still visual. Need filter drawer.
- Wishlist heart buttons are visual. Need saved-items state and later API contract.
- Cart is local front-end state only. Need stronger cart model, quantity editing, persistence, and service-shaped API wrapper.
- Checkout routes are public through Nginx, but the server-side kill switch is
  off while Zen activates the processor terminal. The service and PostgreSQL
  remain loopback-only. RDS, SSM, TaxJar, and a real minimum-amount payment
  test are still follow-up work.
- Newsletter validates locally only. Need submit states and API contract.
- Reviews section is not real. Do not fake ratings or customer reviews.
- PDP is visually functional, but still needs deeper conversion polish and SEO/structured data.

### P1: Best-In-Class Independent Store Experience

Build toward a top DTC jewelry independent store. Prioritize:

- Search overlay with instant results, recent searches, empty state, and keyboard support.
- Filter drawer with category, material, price range, style tags, availability, and sort.
- Cart drawer with quantity stepper, free-shipping progress, estimated subtotal, savings/bundle messaging, and recommended add-ons.
- Wishlist with persistent local state first, then service-ready contract.
- Bundle builder:
  - earrings + necklace + bracelet
  - complete-the-look set
  - dynamic subtotal
  - save set CTA
- Gift guide:
  - under $50
  - pearls
  - minimal gold
  - date night
  - best sellers
- Trust modules:
  - secure checkout
  - 30-day eligible returns
  - material disclosure
  - care guide
  - trackable shipping
- Reviews/UGC module:
  - no fake reviews
  - use placeholder only until real data exists
  - design structure for verified buyer photos, ratings, material notes, and fit notes
- Email capture:
  - inline validation
  - loading/success/error states
  - API contract
  - no fake discount unless business rules confirm it

### P2: SEO, Performance, Analytics, And Service Readiness

- Add product-specific metadata and canonical URLs.
- Add sitemap and robots:
  - `src/app/sitemap.ts`
  - `src/app/robots.ts`
- Add Product JSON-LD and Breadcrumb JSON-LD.
- Do not output fake `aggregateRating` without real review data.
- Add `src/lib/storefront-api.ts` as a local-data facade now and service layer swap point later.
- Define future API contracts:
  - `GET /api/products`
  - `GET /api/products/:slug`
  - `GET /api/search?q=`
  - `POST /api/cart`
  - `PATCH /api/cart/:lineId`
  - `POST /api/newsletter`
  - `POST /api/wishlist`
- Add analytics event naming plan:
  - view_item
  - select_item
  - add_to_cart
  - remove_from_cart
  - begin_checkout
  - search
  - filter_apply
  - newsletter_signup
- Add performance QA around image payloads, LCP, CLS, and mobile scroll performance.

## Recommended Next Implementation Order

1. Search overlay.
2. Filter drawer and URL state.
3. Cart drawer upgrade with quantity editing and free-shipping progress.
4. Wishlist local persistence.
5. Newsletter API contract and states.
6. PDP SEO and structured data.
7. Gift guide / shop-by-occasion modules.
8. Reviews/UGC placeholder architecture.
9. `storefront-api.ts` local data facade and service-shaped data access.
10. Analytics event map and smoke tests.

## Suggested Next Chat Prompt

```text
You are continuing work on the KAYVORA premium women's jewelry DTC storefront in `D:\codex-project\web2`.

First read:
1. `D:\codex-project\web2\docs\NEXT_CHAT_HANDOFF.md`
2. `D:\codex-project\web2\docs\LESSONS_LEARNED.md`
3. `D:\codex-project\LESSONS_LEARNED.md`

Treat `docs/NEXT_CHAT_HANDOFF.md` as the freshest source of truth because the lessons file may contain mojibake in Chinese sections.

Current completed state:
- Next.js 15 / React 19 / TypeScript storefront is running.
- 125 real curated catalog products were imported, 25 per current category.
- Product categories are locked to `Earrings`, `Necklaces`, `Rings`, `Bracelets`, `Pearls`.
- Public catalog data is in `data/storefront/imported-products.json`.
- Internal source audit data is in `data/import/curated-source-audit.json`.
- Public catalog must not expose source URLs or internal audit fields.
- Standalone product images are local under `public/images/catalog/curated/`.
- Listing images and PDP images were fixed to avoid stretching/cropping.
- Product grid typography and button alignment were fixed.
- Listing material swatches now show material types only, from `product.material`.
- PDP may show material plus Size/Length selectors when present.
- Do not show Style, Metal tone, model, SKU, source category, or non-material options as listing swatches.
- Runtime `.next` cache issue was fixed; if running `npm run build`, stop dev server first, then clear `.next` and restart dev before browser QA.

Hard rules:
- Do not add new product categories.
- Do not expose source URLs publicly.
- Do not use unsupported claims like `hypoallergenic`, `solid gold`, `real diamond`, or `Made in USA`.
- Do not fake reviews, ratings, inventory, shipping guarantees, or legal guarantees.
- Do not stretch images.
- Do not use destructive git reset/checkout commands because the repo has many untracked files.

Your task:
Continue improving the site toward a best-in-class independent jewelry store. Start with P0 commerce functionality, not a broad redesign.

Recommended first phase:
1. Implement a real search overlay.
2. Implement a filter drawer with URL state.
3. Preserve current product card layout, material-only listing swatches, and category governance.
4. Add focused tests and Playwright desktop/mobile visual QA.

After each meaningful phase run:
- `npm test`
- `npm run test:storefront`
- `npm run test:aliexpress`
- `npm run typecheck`
- `npm run build`
- Playwright QA for homepage, product grid, PDP, mobile viewport, and console health.

Use Superpowers skills when applicable, especially writing-plans for multi-step implementation, systematic-debugging for bugs, and verification-before-completion before claiming completion.
```

