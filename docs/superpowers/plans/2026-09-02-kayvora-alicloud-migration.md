# KAYVORA Alibaba Cloud Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deploy KAYVORA independently on Alibaba Cloud and remove the retired KAYVORA Stripe payment channel while keeping guest cart review available.

**Architecture:** The static Next.js export will be served by a dedicated KAYVORA Nginx virtual host and versioned release path. Checkout remains a client-side cart summary with payment unavailable; no KAYVORA payment service, Stripe SDK, payment proxy, or payment credential is deployed.

**Tech Stack:** Next.js static export, React, TypeScript, Node test runner, Nginx, systemd, Let's Encrypt.

---

### Task 1: Lock the disabled-payment contract with tests

**Files:**
- Modify: `scripts/tests/checkout-client.test.mjs`
- Modify: `scripts/tests/commerce-deployment.test.mjs`
- Modify: `scripts/tests/commerce-skeleton-routes.test.mjs`

- [ ] **Step 1: Write failing checkout test**

Require checkout source to omit `@stripe/`, `EmbeddedCheckout`, and
`/api/checkout/session`, while retaining `CART_STORAGE_KEY` and the exact
message `Payment checkout is temporarily unavailable.`.

- [ ] **Step 2: Run the focused checkout test and verify it fails**

Run: `node --test scripts/tests/checkout-client.test.mjs`

Expected: failure because the current component imports and mounts Stripe.

- [ ] **Step 3: Write failing deployment test**

Require the KAYVORA Nginx configuration to omit `stripe.com`, omit
`/api/checkout/`, and serve `/var/www/kayvora/current`.

- [ ] **Step 4: Run deployment test and verify it fails**

Run: `node --test scripts/tests/commerce-deployment.test.mjs`

Expected: failure because the current configuration permits Stripe and proxies
checkout API paths.

### Task 2: Replace Stripe checkout with disabled checkout review

**Files:**
- Modify: `src/components/CheckoutClient.tsx`
- Modify: `src/components/CheckoutSimulationStatusClient.tsx`
- Modify: `src/app/checkout/success/page.tsx`
- Modify: `src/app/globals.css`

- [ ] **Step 1: Implement the minimal disabled checkout component**

Render cart lines, local subtotal, the existing empty-cart state, shipping
policy text, and an unavailable status. Do not fetch checkout configuration,
create sessions, or import payment libraries.

- [ ] **Step 2: Replace payment-success behavior**

Make the success page state that no order confirmation is available while
payments are disabled and link back to `/checkout`; it must not query a payment
session or clear a cart.

- [ ] **Step 3: Run focused tests and verify they pass**

Run: `node --test scripts/tests/checkout-client.test.mjs scripts/tests/commerce-skeleton-routes.test.mjs`

Expected: all selected tests pass.

### Task 3: Remove KAYVORA Stripe runtime and deployment surface

**Files:**
- Modify: `package.json`
- Modify: `server/commerce-api.mjs`
- Modify: `server/commerce/api.mjs`
- Delete: `server/commerce/stripe-checkout.mjs`
- Modify: `deploy/nginx/kayvora-commerce.conf`
- Modify: `deploy/systemd/kayvora-commerce-local.service`
- Modify: `scripts/tests/commerce-api.test.mjs`
- Modify: `scripts/tests/stripe-checkout.test.mjs`
- Modify: `scripts/tests/commerce-http-security.test.mjs`
- Modify: `scripts/tests/commerce-contracts.test.mjs`

- [ ] **Step 1: Remove Stripe package declarations and Stripe-only tests**

Delete `stripe`, `@stripe/react-stripe-js`, and `@stripe/stripe-js` from
`package.json`; replace Stripe-only test assertions with disabled-payment
contract assertions.

- [ ] **Step 2: Remove Stripe runtime creation and routes**

Remove the Stripe client, payment-session status calls, and all Stripe
environment consumption. Retain no KAYVORA endpoint that can create or inspect
a payment transaction.

- [ ] **Step 3: Remove Stripe CSP and KAYVORA checkout proxying**

Change the KAYVORA Nginx virtual-host root to `/var/www/kayvora/current` and
use a static-site CSP without Stripe origins or checkout proxy locations.

- [ ] **Step 4: Run runtime and deployment tests**

Run: `node --test scripts/tests/commerce-api.test.mjs scripts/tests/commerce-deployment.test.mjs scripts/tests/commerce-http-security.test.mjs scripts/tests/commerce-contracts.test.mjs`

Expected: all selected tests pass without Stripe configuration.

### Task 4: Build and publish an isolated Alibaba release

**Files:**
- Create on host: `/var/www/kayvora/releases/<timestamp>`
- Create on host: `/etc/nginx/conf.d/kayvora.conf`
- Create on host after DNS: `/etc/letsencrypt/live/orscmakeyon.com/`

- [ ] **Step 1: Build and package static export locally**

Run: `npm ci`, `npm run build`, then archive `out/` only. Do not run a
KAYVORA payment service on Alibaba.

- [ ] **Step 2: Upload and atomically activate the release**

Create a timestamped directory under `/var/www/kayvora/releases`, extract the
archive, set owner readable by Nginx, and replace only the `current` symlink.

- [ ] **Step 3: Add an HTTP KAYVORA virtual host**

Serve `orscmakeyon.com` and `www.orscmakeyon.com` from the KAYVORA release.
Do not edit `/etc/nginx/conf.d/geranoveltis.conf` or stop
`geranoveltis-checkout.service`.

- [ ] **Step 4: Validate Nginx and origin behavior**

Run `nginx -t`, reload Nginx, and use `curl --resolve`/Host headers to verify
the KAYVORA product and checkout routes.

### Task 5: Complete public HTTPS after DNS cutover

**Files:**
- Modify on host: `/etc/nginx/conf.d/kayvora.conf`

- [ ] **Step 1: Verify DNS A records**

Confirm both `orscmakeyon.com` and `www.orscmakeyon.com` resolve to
`47.85.90.246` before requesting a certificate.

- [ ] **Step 2: Issue certificate and enable redirects**

Use Certbot's Nginx flow, redirect `www` to apex, and reload only after
`nginx -t` succeeds.

- [ ] **Step 3: Verify public production behavior**

Verify HTTPS on both hostnames, KAYVORA product availability, guest cart,
disabled checkout state, and no requests to Stripe domains.

### Task 6: Record the migration

**Files:**
- Modify: `docs/NEXT_CHAT_HANDOFF.md`
- Modify: `docs/LESSONS_LEARNED.md`

- [ ] **Step 1: Record active host, release path, payment state, and DNS status**

Update the handoff with the Alibaba IP, KAYVORA release path, preserved
Geranoveltis boundary, and whether HTTPS is pending or active.

- [ ] **Step 2: Append a UTF-8 post-mortem**

Record the distinction between independent sites on one host, the retired AWS
disk constraint, the Stripe removal boundary, exact verification commands, and
future avoidance rules.
