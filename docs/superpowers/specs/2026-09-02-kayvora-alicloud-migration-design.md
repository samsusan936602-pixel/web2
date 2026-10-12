# KAYVORA Alibaba Cloud Migration Design

## Goal

Move the public KAYVORA storefront from the retired AWS host to the confirmed
Alibaba Cloud instance without disrupting the existing `geranoveltis.com`
application. Remove KAYVORA's former Stripe payment channel until a replacement
gateway is explicitly integrated.

## Scope

- Publish KAYVORA as a separate Nginx virtual host and release tree under
  `/var/www/kayvora` on `47.85.90.246`.
- Keep the existing `/var/www/geranoveltis`, `geranoveltis-checkout.service`,
  port `3101`, and its Nginx configuration unchanged.
- Preserve guest cart behavior. The `/checkout` page must show the cart and a
  clear temporarily-unavailable payment state; it must not load Stripe, create
  payment sessions, or collect payment data.
- Remove KAYVORA Stripe SDK packages, checkout client/server paths, live key
  configuration, Stripe CSP allowances, and Stripe-specific tests.
- Configure HTTPS after `orscmakeyon.com` and `www.orscmakeyon.com` resolve to
  the Alibaba Cloud instance. Until then, expose only the dedicated HTTP
  virtual host for ACME validation and direct-origin verification.

## Architecture

The Next.js site remains a static export. Nginx serves the active release via
`/var/www/kayvora/current`. KAYVORA will not run a payment sidecar while
payments are disabled. The existing newsletter flow is retained only if its
separate server route remains part of the static deployment contract; no
payment routes are proxied.

KAYVORA checkout becomes a local-cart review page. It reads the same guest cart
storage key as the storefront, renders its products and subtotal, and presents
an unavailable notice. The success route is replaced by a non-payment order
status placeholder so it cannot imply an order was paid.

## Data and Security

- No Stripe publishable or secret key is shipped to the browser or server.
- No `/api/checkout/*` or `/api/stripe/*` KAYVORA route is proxied by Nginx.
- KAYVORA CSP has no Stripe origins.
- The existing Geranoveltis Stripe service remains out of scope and untouched.
- The active public domain remains `orscmakeyon.com`; `www` redirects to the
  apex.

## Deployment and Verification

1. Build the static export locally and verify no Stripe string or dependency is
   present in its public checkout artifacts.
2. Upload a versioned release to `/var/www/kayvora/releases/<timestamp>` and
   atomically point `/var/www/kayvora/current` at it.
3. Add a dedicated KAYVORA Nginx virtual host without changing the existing
   Geranoveltis file, then verify `nginx -t` before reload.
4. Verify by Host header on the Alibaba origin: product page, guest add-to-cart,
   checkout cart summary, unavailable state, and absence of Stripe network
   requests/API routes.
5. After DNS reaches `47.85.90.246`, obtain a Let's Encrypt certificate and
   verify both apex and `www` over HTTPS.

## Acceptance Criteria

- `geranoveltis.com` continues serving its current site and its checkout
  service stays active.
- KAYVORA serves independently from the Alibaba instance.
- KAYVORA has no Stripe package, client SDK import, Stripe API call, payment
  proxy, or KAYVORA Stripe key on the new host.
- Guests can browse, add products to cart, and view the checkout summary.
- Guests cannot initiate a payment until a replacement gateway is added.
