# KAYVORA Payments Deployment

## Architecture

The storefront remains a static Next.js export. Nginx serves the static files
and proxies checkout, order status, and Authorize.Net webhooks to the Node
commerce service on `127.0.0.1:4320`.

The browser uses Authorize.Net AcceptUI. Full card numbers, expiration dates,
and card security codes do not enter KAYVORA JavaScript, HTTP requests, logs, or
PostgreSQL. The server receives only the short-lived Authorize.Net opaque nonce.

## AWS RDS PostgreSQL

Create PostgreSQL in `us-west-1`, in the same VPC as the EC2 instance:

- Private DB subnets; no public access.
- Storage encryption enabled.
- Automated backups retained for at least seven days.
- Deletion protection enabled.
- Security group ingress on TCP 5432 from the EC2 instance security group only.
- Use the smallest supported burstable PostgreSQL instance for sandbox, then
  resize from measured production load.

The `DATABASE_URL` must use the RDS endpoint and an application-only database
role. Do not use the RDS master user at runtime.

## Systems Manager Parameters

Attach an EC2 instance role that permits `ssm:GetParameter` only for
`arn:aws:ssm:us-west-1:*:parameter/kayvora/commerce/*` and KMS decryption for
the selected parameter key.

Create every variable listed in `.env.example` as a parameter under:

```text
/kayvora/commerce/DATABASE_URL
/kayvora/commerce/DATABASE_SSL
/kayvora/commerce/AUTHORIZENET_ENV
/kayvora/commerce/AUTHORIZENET_API_LOGIN_ID
/kayvora/commerce/AUTHORIZENET_TRANSACTION_KEY
/kayvora/commerce/AUTHORIZENET_SIGNATURE_KEY
/kayvora/commerce/AUTHORIZENET_PUBLIC_CLIENT_KEY
/kayvora/commerce/TAXJAR_ENV
/kayvora/commerce/TAXJAR_API_TOKEN
/kayvora/commerce/TAX_ORIGIN_ZIP
/kayvora/commerce/TAX_ORIGIN_STATE
/kayvora/commerce/TAX_ORIGIN_CITY
/kayvora/commerce/TAX_ORIGIN_STREET
/kayvora/commerce/BREVO_API_KEY
/kayvora/commerce/BREVO_SENDER_EMAIL
/kayvora/commerce/SUPPORT_RECIPIENT_EMAIL
/kayvora/commerce/STOREFRONT_ORIGINS
```

Use `SecureString` for credentials, tokens, the database URL, and email
addresses. Do not send these values through chat or put them in deployment
archives.

## EC2 Installation

1. Create the unprivileged `kayvora` user and release path
   `/opt/kayvora/current`.
2. Install Node.js, npm, AWS CLI v2, Nginx, and the Amazon RDS CA bundle at
   `/etc/ssl/certs/global-bundle.pem`. The systemd unit pins PostgreSQL TLS to
   this file through `DATABASE_CA_FILE`.
3. Install production dependencies with `npm ci --omit=dev`.
4. Generate and include `data/storefront/commerce-catalog.json` in the release.
5. Install `deploy/systemd/kayvora-commerce.service` in `/etc/systemd/system/`.
6. Include `deploy/nginx/kayvora-commerce.conf` inside the TLS server block.
7. Run `nginx -t`, reload Nginx, then enable and start the commerce service.

The systemd unit loads SSM parameters into a mode-0600 runtime file, executes
the PostgreSQL migration, and starts the loopback-only service.

## Temporary Local Integration Mode

This mode is only for connecting and privately testing the production gateway
before RDS, SSM, and TaxJar are available.

- Install PostgreSQL on the EC2 instance and bind it to loopback only.
- Store settings in `/etc/kayvora/commerce.env`, owned by root with mode `0600`.
- Install `deploy/systemd/kayvora-commerce-local.service`.
- Set `DATABASE_SSL=false` and `TAXJAR_ENV=disabled`.
- Keep the public static checkout unchanged while testing the API and one
  minimum-amount production transaction.

The local service unit reads the root-managed file through systemd and runs the
application as the unprivileged `kayvora` user. Do not place the environment
file in `/opt/kayvora/current` or any deployment archive.

TaxJar-disabled quotes intentionally record `tax_status=not_configured` and
`tax_cents=0`. This is a technical integration state, not a determination that
the business has no sales-tax collection obligation.

### Current Public Suspension

Public checkout was suspended on 2026-07-24 after the Zen dashboard showed the
assigned Authorize.Net terminal as `Inactive`. Nginx still proxies checkout,
order status, and the signed webhook to the loopback commerce service, but
`CHECKOUT_ENABLED=false` prevents quote/payment requests and withholds the
public AcceptUI configuration.

Set `CHECKOUT_ENABLED=true` only after Zen confirms that the terminal is active
and its VAR/boarding identifiers match the production Authorize.Net gateway.
A real minimum-amount payment and immediate void/refund have not yet been
performed. Do not describe the processor-to-settlement path as fully verified
until that test is complete.

Enter production Authorize.Net credentials directly on the server:

```bash
sudo /usr/local/sbin/kayvora-set-authorize-credentials
```

The prompts hide all four values. The helper validates the API Login ID and
Transaction Key against Authorize.Net before replacing the root-owned
environment file and restarting the service. Do not paste credentials into
chat, shell history, deployment archives, or source files.

## Authorize.Net And Zen Activation

For sandbox, create separate Authorize.Net sandbox credentials and keep
`AUTHORIZENET_ENV=sandbox`. Configure the webhook URL:

```text
https://orscmakeyon.com/api/webhooks/authorize-net
```

Before production:

1. Ask Zen Payments to confirm that the approved MID and underlying supported
   processor are attached to the production Authorize.Net gateway.
2. Confirm the customer statement descriptor contains the approved KAYVORA
   DBA name.
3. Generate new production API Login ID, Transaction Key, Signature Key, and
   Public Client Key directly in the Authorize.Net merchant interface.
4. Update the SSM parameters and set `AUTHORIZENET_ENV=production`.
5. Review Authorize.Net fraud filters and card-brand permissions.
6. Restart the service and confirm `/api/checkout/config` reports production.

Refunds and voids are performed in the Authorize.Net or Zen portal. Signed
webhooks synchronize the resulting order status to PostgreSQL.

## Verification

Run:

```bash
npm run commerce:catalog
npm test
npm run typecheck
npm run build
curl --fail http://127.0.0.1:4320/health
curl --fail https://orscmakeyon.com/api/checkout/config
```

In sandbox, test an approved card and ZIP `46282` for a general decline. Submit
the same payment request twice with one idempotency key and verify only one
Authorize.Net transaction exists. Replay a signed webhook and verify only one
webhook event is stored.

Production smoke testing must use the lowest merchant-approved amount, followed
by an immediate portal void or refund. Verify the order status, Brevo email,
TaxJar record, and webhook event before enabling customer traffic.
