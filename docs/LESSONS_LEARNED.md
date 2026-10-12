# Lessons Learned

## 2026-07-03 orscmakeyon Jewelry Storefront Visual QA

### Core Error Records

- **把横�?contact sheet 当普�?`<img>` 裁切**：lookbook �?Summer Light 区域复用同一张横向拼图时，仅�?`object-position` 不能得到单张稳定图片，最终出现重复画面、窄条、拼接边和不专业的裁切�?- **通用 section 子元素样式误伤布局**：`.collection-band > *` 同时作用于文案、图片和 CTA，导�?`NEW IN` �?`Summer Light` 形成不稳定横向排列，和设计稿的标题层级不一致�?- **只看整体长截图不�?*：整页截图看起来“方向对”，但局部商品区、lookbook 区仍有明显排版和裁切问题。必须对高风险区�?focused screenshot�?- **fixed header 的首屏样式没有滚动状�?*：透明导航�?`mix-blend-mode` 适合 hero，但滚到浅色内容区后会透出下方图片，造成脏乱�?- **生产构建后继续使用旧 dev server 会误报资源错�?*：`next build` 会刷�?`.next`，旧开发服务可能加载不�?dev chunks；构建后做浏览器 QA 前必须重�?dev server�?
### Correct Solution

- Contact sheet 只能用两种方式之一处理�?  1. 生成并保存独立图片资产；
  2. 用固定容�?+ `background-size` + 明确 `background-position` 做确定性切片�?- 文字区、图片区、CTA 区必须使用命�?class，不要靠泛化子选择器承担所有布局�?- 对视觉关键区保存 focused QA 截图，例如：
  - `tmp/qa/product-grid-alignment.png`
  - `tmp/qa/header-solid-fix.png`
  - `tmp/qa/lookbook-band-fix.png`
- 滚动导航必须有两套状态：hero 透明状态，以及内容区实体背景状态�?- 每次 `npm run build` 后，如果还要验证 `npm run dev` 页面，必须重启端口服务再截图�?
### Avoidance Rules

1. **不要把拼图资产当单图直接上页面�?* 横向/纵向 contact sheet 必须拆成独立文件，或用确定�?background crop，并用浏览器截图确认没有重复、窄条和拼接边�?2. **每个视觉 section 必须有自己的命名布局 class�?* 禁止用宽泛的 `section > *` 规则同时控制文案、图片和 CTA�?3. **首屏特效不能无条件延续到全站�?* fixed header、blend mode、透明背景、parallax、overlay 都必须定义滚动后或浅色区状态�?4. **视觉 QA 必须包含局部截图�?* 至少检查首屏、商品卡、lookbook/图库、footer/政策区、移动端 390px，不允许只凭整页缩略图判断�?5. **构建后浏览器 QA 先重启服务�?* Next.js 项目运行�?`next build` 后，必须重启本地 dev/start 服务再跑 Playwright�?
## 2026-07-03 Motion And First-Viewport Upgrade

### Core Error Records

- **图片容器把素材拉伸变�?*：New-in 区域使用横向 contact sheet 做宽幅展示时，如果让单个切片填满非原始比例容器，就会把模�?饰品压扁，客户会立刻感觉廉价�?- **把“上下浮动”误当高级动�?*：lookbook 的常驻上下波动没有叙事意义，也不符合轻奢饰品的高级感；高端动效应该服务浏览节奏、焦点切换和材质细节�?- **首屏过高导致信息不可一眼读�?*：hero 接近 980px 时，客户第一眼看不到下一屏提示和完整交易信号，转化信息密度不足�?
### Correct Solution

- 所有视觉资产必须声�?`src`、`alt`、`cropPosition`、`aspectRatio`、`role`，由统一组件渲染�?- New-in 图用固定比例媒体框和 crossfade/mask wipe 轮换，不拉伸素材�?- Lookbook �?editorial carousel �?active-focus 动效，自动推进、hover 暂停、按钮播�?暂停，不做常驻上下跳动�?- Hero 高度控制�?`clamp(680px, 86svh, 820px)`，让品牌、卖点、CTA、stack builder 和下一�?local view 同屏出现�?- `prefers-reduced-motion` 下必须关闭自动轮换和 transform 动效�?
### Avoidance Rules

1. **图片永远不能靠容器强拉成目标比例�?* 先确认素材原始比例，再选择独立裁切、固定画�?`object-fit: cover`，或确定�?background crop�?2. **高级动效必须有目的�?* 允许 slow zoom、crossfade、mask wipe、stagger reveal、hover focus；禁止无意义常驻上下波动�?3. **首屏必须�?1440x900 �?390x844 信息密度 QA�?* 客户第一眼必须看到品牌、核心卖点、主 CTA、关键商�?stack 信号和下一屏提示�?4. **轮播必须支持暂停�?reduced-motion�?* 自动播放不能牺牲可读性、可访问性或用户控制�?
## 2026-07-03 Jewelry Product Import Category Governance

### Core Rule

- **导入产品必须严格使用当前公开商品分类�?* 当前 `ProductCategory` 只有 `Earrings`、`Necklaces`、`Rings`、`Bracelets`、`Pearls`。任�?`Charms`、`Anklets`、`Accessories`、拼写漂移或自动推断出的新分类，都必须进�?rejected/人工审校，不能导�?public catalog�?
### Avoidance Rules

1. **不要在导入时新增分类�?* 新分类必须先经过产品策略和前端导航设计确认，再改类型、筛选、页面和测试�?2. **不要把供应商分类直接照搬�?public catalog�?* 供应商分类只能作为内部审校线索，导入前必须映射到当前 `ProductCategory`�?3. **分类失败宁可拒绝，不可乱归类�?* 不确定的商品保留 source audit 信息并进入人�?review，不允许为了数量牺牲分类一致性�?

## 2026-07-08 KAYVORA Public Brand Rename And Deployment

### Core Error Records / 核心错误记录

- **Bulk replacement can corrupt tests**: A broad brand replacement changed a hygiene test from forbidding the former brand to forbidding `KAYVORA`, so the new brand failed its own guardrail.
- **Frontend/server email boundary was blurred**: `StorefrontClient.tsx` imported from `src/lib/email-relay.mjs`, which also contained the operational support mailbox. That made the old domain appear in public HTML and client chunks even after visible copy was changed.
- **Legacy search patterns can false-positive on framework internals**: Searching for a short `ORSC` token matched Next internals like `errorScripts`. Use full former-brand patterns instead.
- **SSH deployment can fail after upload**: One deployment attempt uploaded the archive but timed out before running the remote release switch, so deployment needs separate verification for `/tmp` archive presence and remote `nginx -t` output.

### Correct Solution / 正确解决方案

- Rebranded public storefront, policies, metadata, product slugs, footer copyright, sender names, package metadata, and project handoff text to `KAYVORA`.
- Split public contact form validation into `src/lib/contact-contract.mjs`; kept the operational mailbox only in `src/lib/email-relay.mjs` for server-side Brevo relay.
- Replaced visible footer/contact email links with a `Contact Form` / `Use the contact form` entry so public pages and client chunks do not expose the former domain.
- Deployed static export to EC2 release `20260708213527` and reloaded Nginx after a successful config test.

```powershell
node --test scripts/tests/email-relay.test.mjs scripts/tests/public-text-hygiene.test.mjs scripts/tests/header-footer-ia.test.mjs
node --test scripts/tests/public-text-hygiene.test.mjs scripts/tests/header-footer-ia.test.mjs scripts/tests/storefront-commerce.test.mjs scripts/tests/imported-public-catalog.test.mjs
npm run typecheck
npm run test:storefront
npm run test:aliexpress
npm run build
rg -n 'orscmakeyon|support@orscmakeyon\.com|ORSC MAKEYON|ORSC Makeyon|Makeyon' out -g '!*.map'
```

### Avoidance Rules / 避坑指南

1. **Separate client contracts from server relay config**: Frontend modules must not import modules that contain private or legacy operational mailbox constants.
2. **Search full legacy strings**: Use full patterns such as `orscmakeyon`, `support@orscmakeyon.com`, and `ORSC MAKEYON`; avoid short fragments like `ORSC` that can match framework words.
3. **Protect intentional server-only config**: If an old domain remains operational for email routing, keep it server-side only and prove it is absent from public HTML and client JS chunks.
4. **Verify both source and export output**: A source search is not enough for static sites; always scan `out/` and deployed pages after `npm run build`.
5. **Treat deployment as two phases**: If SSH times out, confirm whether the archive reached `/tmp`, then run the remote release switch separately with `nginx -t` evidence.

### Verification Evidence

- `node --test scripts/tests/email-relay.test.mjs scripts/tests/public-text-hygiene.test.mjs scripts/tests/header-footer-ia.test.mjs`: 16 passing tests.
- `node --test scripts/tests/public-text-hygiene.test.mjs scripts/tests/header-footer-ia.test.mjs scripts/tests/storefront-commerce.test.mjs scripts/tests/imported-public-catalog.test.mjs`: 26 passing tests.
- `npm run typecheck`: passed.
- `npm run test:storefront`: passed, 131 products and 9 policy links.
- `npm run test:aliexpress`: passed.
- `npm run build`: passed and generated 164 static pages.
- `out/` search for the former brand and old public mailbox returned no matches.
- Online checks showed homepage clean, main policy pages clean, and client chunks clean.
- Playwright screenshots: `tmp/qa/kayvora-home-desktop.png`, `tmp/qa/kayvora-privacy-desktop.png`; both checks passed with no console errors.

## 2026-07-10 KAYVORA Policy Ownership And Authorization

### Core Error Records / 核心错误记录

- **Ownership was too implicit**: The footer copyright and Terms intellectual property section mentioned KAYVORA, but each policy page did not explicitly state that policies are issued and maintained by KAYVORA.
- **Server-only legacy email remains intentional**: The operational support mailbox still uses the old domain in `src/lib/email-relay.mjs`, so verification must separate server-only relay config from public pages and client chunks.
- **Existing policy-depth tests have unrelated stale expectations**: `scripts/tests/policy-content-depth.test.mjs` still contains older expectations such as live-chat and 7-day shipping phrasing, so ownership verification needed a focused test file.

### Correct Solution / 正确解决方案

- Added a shared `Ownership & Authorization` panel to every policy page in `src/app/policies/[slug]/page.tsx`.
- Updated Terms of Service intellectual property copy in `src/lib/catalog.ts` so KAYVORA owns or is authorized to use storefront photography, product copy, policy text, logos, page design, and related customer-facing content.
- Updated About KAYVORA copy to identify KAYVORA as the company responsible for the storefront, public policies, brand presentation, and customer-facing materials.
- Added `scripts/tests/policy-ownership.test.mjs` for a focused ownership/authorization guard.
- Deployed static release `20260710011212` to EC2 and reloaded Nginx after config validation.

```powershell
node --test scripts/tests/policy-ownership.test.mjs scripts/tests/public-text-hygiene.test.mjs scripts/tests/header-footer-ia.test.mjs
npm run typecheck
npm run test:storefront
npm run test:aliexpress
npm run build
```

### Avoidance Rules / 避坑指南

1. **Put ownership where customers read policies**: Shared legal ownership notes should render on every policy page, not only in footer copyright.
2. **Keep server-only legacy config out of public checks**: Old operational email domains may exist only in server relay modules; public pages and client chunks must remain clean.
3. **Use focused tests for new legal copy**: When broad policy tests contain stale unrelated expectations, add a narrow test that proves the requested policy requirement.
4. **Verify deployed policy pages**: After build and deploy, check live `/policies/*` pages for the new legal copy and for absence of old-brand text.

### Verification Evidence

- `node --test scripts/tests/policy-ownership.test.mjs scripts/tests/public-text-hygiene.test.mjs scripts/tests/header-footer-ia.test.mjs`: 14 passing tests.
- `npm run typecheck`: passed.
- `npm run test:storefront`: passed, 131 products and 9 policy links.
- `npm run test:aliexpress`: passed.
- `npm run build`: passed and generated 164 static pages.
- Online checks for `shipping`, `returns`, `privacy`, `terms`, and `about`: ownership note present and old brand absent.
- Playwright check of `https://orscmakeyon.com/policies/terms`: ownership copy present, old brand absent, no console errors; screenshot saved to `C:/Users/app/AppData/Local/Temp/kayvora-policy-ownership-terms.png`.

## 2026-07-10 AI Crawler Access And Production Sitemap

### Core Error Records / 核心错误记录

- **Cloudflare was not in the HTTP request path**: The apex and `www` A records were both DNS-only (`proxied: false`), so Bot Fight Mode, AI crawler blocking, and other Cloudflare edge mitigations could not be responsible for website crawl failures.
- **The production build used a test fallback origin**: `src/lib/seo.ts` defaulted to `https://mirasol.example` when `NEXT_PUBLIC_SITE_URL` was absent. This made the live `robots.txt` advertise the wrong sitemap and generated sitemap entries with a non-production origin.
- **The API token lacked Bot Management permission**: The token could read the zone and DNS records, but `GET /zones/{zone_id}/bot_management` returned Cloudflare authentication error `10000`. Bot settings require the zone-level `Bot Management Read` or `Bot Management Edit` permission.

### Correct Solution / 正确解决方案

- Confirmed the Cloudflare proxy state through the DNS Records API before changing security settings.
- Kept the existing crawler policy in `src/app/robots.ts`: public pages are allowed for `User-Agent: *`, while account, checkout, login, registration, and API routes remain disallowed.
- Changed `FALLBACK_SITE_URL` in `src/lib/seo.ts` to `https://orscmakeyon.com` and added `scripts/tests/site-url.test.mjs` as a regression guard.
- Built and deployed EC2 release `20260710212149`, then reloaded Nginx after a successful config test.

```powershell
node --test scripts/tests/site-url.test.mjs scripts/tests/public-text-hygiene.test.mjs
npm run typecheck
npm run build
```

### Avoidance Rules / 避坑指南

1. **Check proxy state first**: Before diagnosing Cloudflare blocking, inspect the A/AAAA/CNAME record's `proxied` value and the live response headers.
2. **Do not use placeholder SEO origins in production fallbacks**: The fallback used by robots, sitemap, canonical URLs, and JSON-LD must be the live storefront origin.
3. **Separate crawler access from private-route exposure**: Allow public catalog and policy pages while continuing to disallow account, checkout, authentication, and API routes in `robots.txt`.
4. **Test representative crawler identities**: Verify root, `robots.txt`, and one product page with GPTBot, ChatGPT-User, OAI-SearchBot, ClaudeBot, PerplexityBot, and Googlebot user agents.
5. **Request the exact Cloudflare permission**: API automation of bot settings requires zone-level `Bot Management Edit`; `Zone Settings Edit` alone is insufficient.

### Verification Evidence

- Focused tests: 7 passed, 0 failed.
- `npm run typecheck`: passed.
- `npm run build`: passed and exported 164 routes.
- Live AI crawler checks: 18 of 18 requests returned HTTP 200 with no `cf-mitigated` header.
- Live `robots.txt`: allows `/` and points to `https://orscmakeyon.com/sitemap.xml`.
- Live sitemap contains the production origin and no longer contains `mirasol.example`.

## 2026-07-23 KAYVORA Authorize.Net Commerce Service

### Core Error Records / 核心错误记录

- **Static output directory was assumed incorrectly**: The first local HTTP server pointed at `output/`, while Next.js static export writes the site to `out/`. Browser validation initially returned false 404 results.
- **Public configuration was treated as sufficient readiness**: A Public Client Key and Login ID do not prove the server can charge or verify webhooks. Checkout must stay disabled until the Transaction Key and Signature Key are also configured server-side.
- **Success-page response handling was brittle**: The status UI assumed `order.lines` was always present and crashed while an order summary was incomplete. Payment status pages must tolerate delayed item synchronization.
- **RDS TLS needed an explicit trust path**: `rejectUnauthorized: true` without loading the Amazon RDS CA bundle can fail in production even though local tests pass.
- **The dependency baseline had newly disclosed advisories**: Next.js 15.5.20 and its transitive PostCSS/Sharp versions failed `npm audit`; a patch upgrade and controlled overrides were required.

### Correct Solution / 正确解决方案

- Kept Next.js as a static export and implemented a loopback-only Node commerce service in `server/commerce-api.mjs`.
- Added server-authoritative catalog pricing, a 9-unit per-variant limit, a 30-line order limit, `$75` free shipping, `$6.95` standard shipping, TaxJar zero-tax fallback with alerts, Authorize.Net `authCaptureTransaction`, signed webhook processing, and PostgreSQL row locking/idempotency.
- Replaced all card fields and simulated approvals with Authorize.Net AcceptUI. Only opaque payment data crosses the KAYVORA API boundary.
- Added Nginx, systemd, SSM, RDS migration, and deployment instructions under `deploy/` and `docs/PAYMENTS_DEPLOYMENT.md`.
- Loaded the RDS CA text from `DATABASE_CA_FILE` and supplied it to `pg` with certificate verification enabled.

```powershell
npm test
npm run typecheck
npm run build
npm audit --audit-level=moderate
python -m http.server 3001 --bind 127.0.0.1 --directory out
```

### Avoidance Rules / 避坑指南

1. **Never trust browser totals**: Rebuild every line from product and variant IDs in the generated commerce catalog before tax or payment.
2. **Gate checkout on complete gateway readiness**: Public AcceptUI keys alone must never enable the pay button; require server credentials and webhook verification configuration too.
3. **Keep payment data out of the application boundary**: Do not add PAN, expiration, CVC, or opaque nonce columns, logs, client storage, or local card inputs.
4. **Pin RDS TLS explicitly**: Install the AWS CA bundle and pass its content to the PostgreSQL driver with `rejectUnauthorized: true`.
5. **Do not activate a partial payment deployment**: Stage code if necessary, but do not switch Nginx or systemd until RDS, SSM, sandbox gateway, TaxJar, and origin settings are all verifiably available.

### Verification Evidence

- `npm test`: 131 passed, 0 failed.
- `npm run typecheck`: passed.
- `npm run build`: passed with Next.js 15.5.21 and exported 164 pages.
- `npm audit --audit-level=moderate`: 0 vulnerabilities.
- `npm run test:storefront`: passed for 131 products and 9 policy links.
- `output/playwright/checkout-quoted-desktop.png`: server totals and AcceptUI payment state rendered correctly.
- `output/playwright/checkout-quoted-mobile.png`: mobile checkout had no overlap or raw card fields.
- `output/playwright/checkout-success-mobile.png`: approved-order status rendered after the delayed-items resilience fix with zero console errors.
## 2026-07-23 Temporary Local Authorize.Net Integration Mode

### Core Error Records / 核心错误记录

- **RDS and SSM were treated as immediate blockers**: They are required for the intended production architecture, but a private gateway integration can safely use loopback PostgreSQL and a root-owned systemd environment file.
- **Unconfigured TaxJar looked like an outage**: Creating the TaxJar client with an empty token caused every quote to record `calculation_failed` and trigger alerts. An intentional disabled state must be different from a provider failure.
- **Package installation was heavier than expected**: Ubuntu's `apt install npm` pulled a broad Node build toolchain. Check disk space before and after package installation on the small EC2 root volume.
- **Shell interpolation can corrupt remote diagnostics**: PowerShell expanded `$()` and `$?` inside double-quoted SSH commands. Use a single-quoted here-string for remote Bash scripts.

### Correct Solution / 正确解决方案

- Added `isTaxJarEnabled` and `TAXJAR_ENV=disabled`; disabled quotes record `tax_status=not_configured` and zero tax without failure alerts.
- Added `deploy/systemd/kayvora-commerce-local.service` using `/etc/kayvora/commerce.env` through systemd `EnvironmentFile`.
- Installed PostgreSQL 16 and npm on EC2, created a restricted application role with a server-generated password, and kept PostgreSQL on `127.0.0.1:5432`.
- Deployed release `/opt/kayvora/releases/20260723152542`; the API runs as `kayvora` on `127.0.0.1:4320`.
- Added `/usr/local/sbin/kayvora-set-authorize-credentials`, which hides input, validates production API credentials, writes mode-0600 config, and restarts the service.
- Left Nginx and `/var/www/orscmakeyon.com/current` unchanged until credentials and a private real-payment test are complete.

### Avoidance Rules / 避坑指南

1. **Separate disabled from failed tax calculation**: Use `not_configured` for an intentional private integration mode and reserve `calculation_failed` for provider outages.
2. **Never echo generated database or gateway secrets**: Generate and write them within the remote root session; verify only file permissions and readiness state.
3. **Keep temporary services loopback-only**: Do not add Nginx routes or switch static releases before production credentials validate.
4. **Use PowerShell here-strings for remote Bash**: Prevent local expansion of remote `$variables`, command substitutions, and status checks.
5. **Measure small-instance disk impact**: Run `df -h /` before and after apt/npm installation.

### Verification Evidence

- `npm test`: 133 passed, 0 failed.
- `npm run typecheck`: passed.
- `npm run build`: passed and exported 164 pages.
- EC2 `systemctl is-active postgresql`: active.
- EC2 `systemctl is-active kayvora-commerce`: active.
- `curl http://127.0.0.1:4320/health`: `{"ok":true}`.
- Five `commerce_*` PostgreSQL tables were created.
- Live quote check: subtotal 8700 cents, shipping 0, tax 0, `taxStatus=not_configured`, total 8700.
- `/etc/kayvora/commerce.env`: mode `600`, owner `root:root`.
- Authorize.Net production API endpoint connectivity returned HTTP 200.
- Public static release remained `/var/www/orscmakeyon.com/releases/20260710212149`.
## 2026-07-24 Authorize.Net Production Credentials And Webhook Verification

### Core Error Records / 核心错误记录

- **Windows piped input retained a trailing carriage return**: The final Public Client Key passed format validation locally but failed in the remote hidden-input helper. Strip a trailing `\r` from every prompted value before validation.
- **Credential validation raced service startup**: The helper restarted systemd and immediately queried port 4320, producing a false readiness failure. Poll health/config for up to ten seconds after restart.
- **Webhook HMAC key bytes were assumed incorrectly**: Unit tests decoded the 128-character Signature Key as hexadecimal bytes. The production Authorize.Net ping matched HMAC-SHA512 only when the 128-character key was used as text bytes.
- **A registered webhook is not proof of signature correctness**: Registration succeeded while the first real ping received HTTP 401. Always test a signed provider-originated notification end to end.
- **Credentials were pasted into chat**: Even after successful setup, exposed Transaction and Signature Keys are temporary and must be regenerated before public checkout activation.

### Correct Solution / 正确解决方案

- Updated `set-authorize-credentials.sh` to normalize Windows CR input and poll service readiness.
- Verified API Login ID and Transaction Key with Authorize.Net production `authenticateTestRequest` before writing the root-only environment file.
- Exposed only the exact signed webhook path through Nginx; checkout and order APIs remain private.
- Registered the active `KAYVORA Commerce` production webhook with six payment/refund/void/fraud event types.
- Diagnosed production ping signatures without logging the key, signature, or payload; changed webhook verification to HMAC the raw body with the Signature Key text bytes.
- Repeated the official ping: Nginx returned HTTP 200 and PostgreSQL stored `net.authorize.payment.authcapture.created`.

### Avoidance Rules / 避坑指南

1. **Normalize hidden stdin across operating systems**: Remove trailing carriage returns before credential format checks.
2. **Poll after systemd restarts**: Never treat the first immediate connection refusal as a deployment failure.
3. **Verify signatures with provider-originated traffic**: Synthetic unit tests alone cannot prove the provider's key-byte interpretation.
4. **Expose only the webhook before launch**: Keep quote, payment, and order routes private until tax and public checkout are approved.
5. **Rotate conversationally exposed secrets**: Regenerate Transaction and Signature Keys before opening payment traffic.

### Verification Evidence

- Production credential API validation succeeded.
- Loopback checkout config: enabled, production, public fields present.
- Nginx: homepage 200, webhook GET 403, unsigned webhook POST 401, checkout route still private.
- Production webhook registered active with six event types.
- Official ping: webhook HTTP 200, database event count increased from 0 to 1, webhook returned to active.
- `npm test`: 135 passed, 0 failed.
- `npm run typecheck`: passed.
- `npm audit --audit-level=moderate`: 0 vulnerabilities after PostCSS 8.5.12 override.
- `npm run build`: passed and exported 164 pages.
## 2026-07-24 Public Authorize.Net Checkout Activation

### Core Error Records / 核心错误记录

- **AcceptUI initialized before its button existed**: The configuration effect depended only on `config`, but the `.AcceptUI` button rendered only after a quote created `order`. The effect returned while the ref was null and never reran, so the production script and data attributes were absent.
- **The CSP used the wrong production iframe origin**: AcceptUI loads its production iframe from `https://js.authorize.net`, not only `https://accept.authorize.net`. The first browser test created the iframe but CSP blocked it.
- **A successful API smoke test was not enough**: Public configuration and quote requests passed while the customer-visible hosted payment window was still unusable. Browser interaction was necessary to expose both defects.
- **The first repeat build outlived the shell timeout**: The orphaned Next.js build completed after the command timed out. Future runs must wait for the process to exit before starting another build.

### Correct Solution / 正确解决方案

- Added `order` to the AcceptUI initialization effect dependency list in `src/components/CheckoutClient.tsx`.
- Added the production and sandbox script hosts to `frame-src`, preserved Next.js static bootstrap support in `script-src`, and kept the webhook POST-only in `deploy/nginx/kayvora-commerce.conf`.
- Added focused regression assertions in `scripts/tests/checkout-client.test.mjs` and `scripts/tests/commerce-deployment.test.mjs`.
- Deployed static release `/var/www/orscmakeyon.com/releases/20260724165440` and switched Nginx from the webhook-only snippet to the full checkout/order/webhook snippet after `nginx -t`.

```tsx
useEffect(() => {
  if (!config?.enabled || !paymentButtonRef.current) return;
  // Configure and load AcceptUI.
}, [config, order]);
```

```nginx
frame-src 'self' https://jstest.authorize.net https://js.authorize.net
  https://test.authorize.net https://accept.authorize.net;
```

### Avoidance Rules / 避坑指南

1. **Test post-render third-party initialization**: If a hosted-payment button appears conditionally, its initialization effect must depend on the state that renders the button.
2. **Observe real third-party frame origins**: Validate CSP with production browser network and console output, not provider-domain assumptions.
3. **Do not equate quote success with payment readiness**: Open the hosted card modal on desktop and mobile before declaring checkout public.
4. **Deploy atomically**: Extract to a new release, run `nginx -t`, switch the symlink, reload, and retain the previous release for rollback.
5. **Never enter a real card during infrastructure QA**: Verify the empty hosted form and confirm zero payment attempts in PostgreSQL.

### Verification Evidence

- `npm test`: 136 tests passed after the AcceptUI timing fix.
- `npm run typecheck`: passed.
- `npm run build`: passed and exported 164 pages.
- Public quote returned HTTP 201 with server-authoritative pricing and `tax_status=not_configured`.
- Bad-origin quote returned 403; invalid payment data returned 400; webhook GET returned 403; unsigned webhook POST returned 401.
- PostgreSQL: four deployment quotes and zero deployment payment attempts.
- `output/playwright/live-acceptui-production-desktop-20260724.png`: production Authorize.Net hosted form opened without console errors.
- `output/playwright/live-checkout-mobile-20260724.png`: mobile checkout had no overlap.
- `output/playwright/live-acceptui-production-mobile-20260724.png`: hosted payment modal fit the 390 by 844 viewport.
## 2026-07-24 Authorize.Net Gateway vs Processor Terminal Diagnosis

### Core Error Records / 核心错误记录

- **Gateway reachability was treated as processor readiness**: Valid production credentials, Live Mode, AcceptUI, and a working webhook prove the gateway integration, but they do not prove that the MSP processor terminal is active.
- **A verbal binding confirmation was insufficient**: The Zen portal later showed the assigned Authorize.Net terminal as `Inactive`.

### Correct Solution / 正确解决方案

- Called production `authenticateTestRequest` and `getMerchantDetailsRequest` without submitting payment data.
- Confirmed `isTestMode=false`, processor `TSYS Acquiring Solutions`, `eCommerce`, USD, and the expected card brands.
- Compared that gateway result with the Zen terminal status and classified the channel as gateway-ready but not end-to-end active.
- Required next step: Zen/MSP must activate the terminal and confirm the boarding identifiers match the Authorize.Net production gateway. Only then should a minimum live transaction be captured and immediately voided/refunded.

### Avoidance Rules / 避坑指南

1. **Separate gateway and terminal status**: Never infer processor activation from successful API authentication or a working hosted card form.
2. **Require MSP evidence**: Confirm the processor terminal is explicitly `Active` before calling checkout production-ready.
3. **Do not probe with an unapproved real card**: Use read-only merchant details first; perform a live transaction only with explicit authorization.
4. **Verify all three layers**: Check website integration, Authorize.Net gateway mode/processor details, and MSP terminal activation independently.

### Verification Evidence

- Production Authorize.Net authentication: `Ok` / `I00001`.
- Merchant details: `isTestMode=false`, `TSYS Acquiring Solutions`, `eCommerce`, USD, Visa/Mastercard/Discover/American Express.
- Public checkout config: enabled and production with public credentials loaded.
- PostgreSQL: 5 quote orders, 0 payment attempts, 0 gateway transaction IDs.
- Zen portal screenshot: assigned Authorize.Net terminal status `Inactive`.
## 2026-07-28 Homepage Footer Contact Details

### Core Error Records / 核心错误记录

- **An occupied preview port served the wrong project**: Port `4173` was already serving an unrelated site. Visual evidence from that server would have validated the wrong application if the page title and brand had not been checked first.
- **The first origin health check followed the wrong protocol assumption**: Checking `http://127.0.0.1/` without following the configured HTTPS redirect produced an empty match and triggered the deployment rollback even though the extracted release and Nginx configuration were valid.

### Correct Solution / 正确解决方案

- Added a semantic `<address className="footer-contact">` band in `src/components/StorefrontClient.tsx` with clickable email and phone links, the KAYVORA DBA label, and the complete Denver address.
- Added responsive full-width contact styles in `src/app/globals.css`; the desktop layout uses four grid columns and collapses to one column on mobile.
- Started the built static export on a confirmed free port, `4937`, and verified the page title `KAYVORA | Lightweight Luxury Jewelry` before collecting QA evidence.
- Deployed the build as release `/var/www/orscmakeyon.com/releases/20260728150221` and verified the origin directly over HTTPS with the correct SNI/Host mapping:

```bash
curl -kfsS --resolve orscmakeyon.com:443:127.0.0.1 \
  https://orscmakeyon.com/ | grep -Fq 'support@orscmakeyon.com'
```

### Avoidance Rules / 避坑指南

1. **Verify preview identity before QA**: Check both the page title and visible brand whenever reusing or discovering a local port.
2. **Use a confirmed free port**: Start a dedicated static server for the build under test instead of assuming a familiar port belongs to this project.
3. **Match the production protocol in health checks**: When Nginx redirects HTTP to HTTPS, validate the local HTTPS virtual host with `curl --resolve`.
4. **Keep deployment switching reversible**: Retain the previous release and restore its symlink automatically if any post-switch check fails.

### Verification Evidence

- `npm test`: 138 passed.
- `npm run test:storefront`: passed for 131 products and 9 policy links.
- `npm run test:aliexpress`: passed.
- `npm run typecheck`: passed.
- `npm run build`: passed and exported 164 pages.
- `output/playwright/footer-contact-live-desktop-20260728.png`: production desktop footer contact layout.
- `output/playwright/footer-contact-live-mobile-20260728.png`: production 390px footer contact layout without overflow.
- Public HTTPS returned 200 and contained the email, phone, and full DBA address.
- Nginx configuration test succeeded before the production reload.
## 2026-07-30 Stripe Embedded Checkout Activation

### Core Error Records / 核心错误记录

- **Processor status was mixed with gateway choice**: The Zen portal still showed the Authorize.Net terminal as inactive, so the live public path had to move to Stripe instead of continuing to treat Authorize.Net as customer-ready.
- **React state was hidden in a ref**: `CheckoutClient.tsx` stored the Stripe promise in a ref, so React did not rerender after `/api/checkout/config` returned. The customer saw a permanent "Secure checkout is loading" state until the promise moved into `useState`.
- **USD line items did not prevent localized currency display**: Stripe Adaptive Pricing showed a CNY selector for a China-region browser even though the session used USD price data. The session must explicitly disable adaptive pricing when the business requirement is USD-only.
- **A heavy remote deploy overloaded the small EC2 instance**: Running a broad remote archive/npm script caused SSH banner timeouts and required an instance reboot. Small follow-up fixes should copy only changed service/static files into a new release.
- **Stripe Link/Bank UI is not fully controlled by code**: Passing `payment_method_types: ['card']` limits the session intent to card, but Link and some related UI are controlled by Stripe Dashboard payment method settings.

### Correct Solution / 正确解决方案

- Replaced the public checkout provider with Stripe embedded Checkout while preserving the static Next.js storefront and loopback Node commerce service.
- Added Stripe dependencies and server routes:
  - `src/components/CheckoutClient.tsx`
  - `src/components/CheckoutSimulationStatusClient.tsx`
  - `server/commerce/stripe-checkout.mjs`
  - `server/commerce/api.mjs`
  - `server/commerce-api.mjs`
  - `server/commerce/email.mjs`
  - `server/commerce/order-repository.mjs`
  - `server/commerce/pricing.mjs`
- Storefront checkout now reads the guest cart from `kayvora-cart-v1`, creates a server-authoritative Stripe Session, mounts embedded Checkout, and keeps the right-side order summary.
- Server sessions use USD, Stripe automatic tax, U.S.-only shipping, the current `$75` free-shipping rule, and disabled adaptive pricing:

```js
payment_method_types: ['card'],
automatic_tax: { enabled: true },
adaptive_pricing: { enabled: false },
shipping_address_collection: { allowed_countries: ['US'] },
```

- Production deployment used separate static and service releases:
  - `/var/www/orscmakeyon.com/releases/20260730143600`
  - `/opt/kayvora/releases/20260730144500`
- Live Stripe secret values are stored only in `/etc/kayvora/commerce.env` with root-only permissions and must not be echoed into logs or chat.

### Avoidance Rules / 避坑指南

1. **Use state for async client SDK readiness**: Any value that controls render output, such as a Stripe promise, must live in React state, not only in a ref.
2. **Disable Stripe Adaptive Pricing for USD-only stores**: Do not rely on USD price data alone; set `adaptive_pricing: { enabled: false }` per Checkout Session.
3. **Keep third-party wallet toggles in the provider dashboard**: If Link or bank options appear, change Stripe Dashboard payment method configuration in addition to code-level `payment_method_types`.
4. **Deploy small EC2 changes surgically**: For hot fixes, create a new release by copying the current release and replacing only changed files; avoid remote `npm ci` unless necessary.
5. **Verify live checkout without entering a card**: Confirm product access, guest add-to-cart, session creation, embedded iframe mount, currency, shipping, and console/network health before any real charge test.

### Verification Evidence

- `node --test scripts/tests/stripe-checkout.test.mjs scripts/tests/commerce-api.test.mjs scripts/tests/checkout-client.test.mjs`: 14 passing tests.
- `npm test`: 141 passing tests.
- `npm run test:storefront`: passed, 131 products and 9 policy links.
- `npm run test:aliexpress`: passed.
- `npm run typecheck`: passed.
- `npm run build`: passed and exported 164 pages.
- `npm audit --audit-level=moderate`: 0 vulnerabilities.
- Live API check: `/api/checkout/config` returned `provider=stripe`, `enabled=true`, production, and a public publishable key.
- Live session checks created `cs_live_` sessions for Starburst and Pearl carts; Starburst total was `$79.95` with `$6.95` shipping, Pearl total was `$87.00` with free shipping.
- Browser QA: guest opened `https://orscmakeyon.com/products/starburst-studs`, added to cart, opened `/checkout`, and Stripe embedded Checkout mounted with `US$79.95`.
- Browser network: `/api/checkout/config` 200, `/api/checkout/session` 200, Stripe payment page init 200, Stripe elements session 200 with `currency=usd` and `amount=7995`.
- Screenshot evidence: `.playwright-cli/page-2026-07-30T14-50-37-157Z.png`.
## 2026-08-10 Shopify Product CSV Export

### Core Error Records / 核心错误记录

- **Local image paths are not Shopify import URLs**: The public catalog stores images as local `/images/catalog/curated/...` paths. Shopify needs publicly reachable HTTPS image URLs during CSV import.
- **Catalog display options are not necessarily sellable variants**: The existing one-value `Style` and `Metal tone` fields would create unnecessary buyer-facing Shopify selectors if exported directly.
- **A generic CSV is unsafe for catalog migration**: Importing public product data without an explicit privacy validation risks carrying source or audit language into a customer-facing Shopify catalog.

### Correct Solution / 正确解决方案

- Added `scripts/export-shopify-products.mjs`, which reads only `data/storefront/imported-products.json` and produces `output/shopify/kayvora-products.csv`.
- The exporter maps each item to a Shopify-compatible simple product with a `Title` / `Default Title` variant, active Online Store publication, KAYVORA vendor, SKU, USD price, collection, SEO, HTML description, and a public image URL under `https://orscmakeyon.com`.
- Source/audit fields are never read, and the validator rejects restricted source text, duplicate handles/SKUs, non-active rows, non-public image URLs, and missing local image assets.

```powershell
npm run shopify:export
node --test scripts/tests/shopify-product-export.test.mjs
```

### Avoidance Rules / 避坑指南

1. **Convert local product images to public HTTPS URLs**: Never place a project-relative `/images/...` path in Shopify's `Image Src` column.
2. **Export only real purchase variants**: If a product has one SKU and display-only attributes, use `Option1 Name=Title` and `Option1 Value=Default Title` rather than exposing artificial selectors.
3. **Keep source data out of Shopify exports**: Export only from `data/storefront/`; never derive public Shopify fields from `data/import/` audit files.
4. **Validate remote media before handoff**: Check every image URL for HTTP 200 and an `image/*` content type, not merely local file existence.
5. **Use UTF-8 with LF line endings**: Shopify CSV exports must retain their header contract and deterministic row order; do not resave them through locale-dependent spreadsheet tooling before import.

### Verification Evidence

- `node --test scripts/tests/shopify-product-export.test.mjs`: focused Shopify export contract passed.
- `npm run shopify:export`: generated 125 active Shopify products at `output/shopify/kayvora-products.csv`.
- CSV consistency check: 125 product rows plus one header, exact validated serialization, UTF-8-compatible LF output.
- Public image validation: all 125 `https://orscmakeyon.com/images/catalog/curated/...` URLs returned HTTP 200 with an image content type.
- `npm test`: 142 tests passed, 0 failed.
- `npm run typecheck`: passed.

## 2026-08-10 Shopify Image Asset Package

### Core Error Records / 核心错误记录

- **PowerShell wildcard mode was mixed up**: `Copy-Item -LiteralPath '...\\*.svg'` treats the asterisk as text, so the five payment SVG files were omitted even though the rest of the asset archive was created.
- **Archive creation alone did not prove completeness**: The initial ZIP opened successfully while containing 128 of the intended 133 files.

### Correct Solution / 正确解决方案

- Classified the current public website media into Shopify-ready folders under `output/shopify/kayvora-shopify-image-assets/`:
  - `01-product-images/<category>/` for the 125 curated product images.
  - `02-homepage-and-editorial/` for hero and lookbook images.
  - `03-product-placeholders/` for the product fallback image.
  - `04-payment-icons/` for the five payment SVG files.
- Used `Copy-Item -Path 'public\\images\\payment-methods\\*.svg'` for wildcard expansion, then regenerated `output/shopify/kayvora-shopify-image-assets.zip`.
- Compared every copied file with its source by SHA-256 and inspected the archive entry count.

### Avoidance Rules / 避坑指南

1. **Use `-Path` for PowerShell globs**: Never pass `*.svg` through `-LiteralPath`; it disables wildcard expansion.
2. **Validate ZIP entries by category**: Check both total entries and category-specific counts before delivering a material package.
3. **Hash-check copied assets**: For image handoffs, compare source and staged-file hashes rather than trusting copy completion alone.
4. **Keep product assets tied to public categories**: Use the public catalog category when arranging files; do not introduce source or audit taxonomy into a customer-facing asset pack.

### Verification Evidence

- Archive inspection: 133 files total, comprising 125 product images and 5 payment icons.
- SHA-256 comparison: 133/133 staged files matched their source files.
- `output/shopify/kayvora-shopify-image-assets.zip`: regenerated after the payment-icon fix.

## 2026-08-24 GitHub Repository Creation And Project Upload

### Core Error Records

- Generated artifacts were initially visible to Git: output/, .playwright-cli/, tmp/, and tsconfig.tsbuildinfo were present in the worktree and would have inflated or polluted the initial commit without explicit ignore rules.
- The GitHub connector did not expose repository creation: repository metadata and file tools were available, but there was no create-repository operation; relying on that connector alone would have left the upload incomplete.

### Correct Solution

- Added output/, .playwright-cli/, tmp/, and *.tsbuildinfo to .gitignore, then staged only the source project, documentation, deployment configuration, data, and required public assets.
- Confirmed that the local Git Credential Manager returned a stored GitHub credential without printing its value.
- Created a private repository through the GitHub REST API and pushed the local root commit to main:

```powershell
git commit -m "Initial KAYVORA storefront"
git remote add origin https://github.com/samsusan936602-pixel/web2.git
git push -u origin HEAD:main
```

### Avoidance Rules

1. Audit ignored paths before the first commit with git status, git diff --cached --name-only, and git ls-tree.
2. Never print credentials while testing Git authentication; inspect only whether the helper returned credentials.
3. Use a private repository by default when visibility is unspecified if the project contains internal deployment documentation or source-audit data.
4. Verify both Git transport and GitHub API state by comparing local HEAD with origin/main and checking repository visibility, URL, and default branch.

### Verification Evidence

- git status --porcelain: clean after the push.
- git rev-parse HEAD and git rev-parse origin/main: both returned 3996b1d4a87a6fbbba8964ab5017ea9064b613ac.
- git ls-tree -r --name-only origin/main: 275 tracked project files; no output/, tmp/, .playwright-cli/, .next/, node_modules/, .env, or *.tsbuildinfo paths.
- GitHub REST GET /repos/samsusan936602-pixel/web2: private repository, default branch main, URL https://github.com/samsusan936602-pixel/web2.
## 2026-09-02 KAYVORA Alibaba Cloud Migration And Stripe Retirement

### Core Error Records / Core Error Records

- **Shared-instance boundary**: The Alibaba host already ran an unrelated `geranoveltis.com` Nginx virtual host and an active checkout sidecar on port `3101`. Reusing its directories or proxy configuration would have disrupted another public site.
- **Stale static directory route**: An old `out/checkout/` directory made Nginx choose a directory before `checkout.html`, producing a redirect that could expose an obsolete page.
- **Cross-shell interpolation**: PowerShell expanded remote Bash variables in double-quoted SSH commands. The remote script received an empty release target and stopped before activation.

### Correct Solution / Correct Solution

- Published the static export at `/var/www/kayvora/releases/20260902165100` and selected it through `/var/www/kayvora/current`.
- Added `/etc/nginx/conf.d/kayvora.conf` without changing `/etc/nginx/conf.d/geranoveltis.conf`. Its static route rule is `try_files $uri.html $uri $uri/ =404;`.
- Removed the KAYVORA Stripe frontend SDKs, server checkout/session handling, provider-specific email path, dependency declarations, CSP origins, and proxy routes. Checkout now preserves the local guest cart but exposes no payment endpoint.
- Used explicit absolute paths rather than remote shell variables in PowerShell-to-SSH deployment commands.

### Avoidance Rules / Avoidance Rules

1. **Map shared hosts first**: Inspect Nginx virtual hosts, services, and live ports before adding a domain on an existing server.
2. **Build static exports from a fresh output directory**: Rename or remove generated `out` before a release build; never assume the framework deletes obsolete route directories.
3. **Prefer files over directories for exported routes**: Put `$uri.html` before `$uri/` in Nginx static routing when Next.js exports `route.html`.
4. **Avoid mixed-shell variables**: Use explicit absolute targets or a single-quoted here-document for PowerShell-to-SSH deployment scripts.
5. **Separate deployment readiness from DNS readiness**: Verify origin routing with the Host header, then verify public DNS and TLS independently.

### Verification Evidence

- `npm test`: 133 passing tests.
- `npm run typecheck`: passed.
- `npm run build`: passed and exported 164 pages.
- `output/playwright/kayvora-disabled-checkout-20260902.png`: disabled checkout rendered in a real browser; the only console error was a missing favicon.
- Alibaba origin checks: homepage, selected product page, and `/checkout` returned 200; `/api/checkout/config` returned 404; active release had no retired provider marker.
- `nginx -t`, `systemctl is-active nginx`, and `systemctl is-active geranoveltis-checkout.service`: passed on the Alibaba instance.
## 2026-09-02 ASV Preventive Hardening

### Core Error Records / Core Error Records

- **Shared-host exposure**: An unrelated Next.js service bound to `*:3002` on the same public IP as KAYVORA. A DNS-only ASV hostname would scan that port even though KAYVORA itself is static.
- **Unreliable local external test path**: The workstation network used FlClash and reported TCP connectivity that contradicted the host listener list. It cannot substitute for an independent ASV or external Nmap scan.

### Correct Solution / Correct Solution

- Backed up `/etc/systemd/system/makelora.service` to `/root/asv-precheck-20260902/`, then changed its Next.js start arguments to `--hostname 127.0.0.1 --port 3002`. Nginx already proxied to loopback.
- Added persistent firewalld IPv4 and IPv6 drop rules for `3002/tcp` and `3389/tcp` while preserving SSH `22/tcp` and web ports.
- Created DNS-only `scan.orscmakeyon.com` pointing to the Alibaba origin, issued a Let's Encrypt certificate, and configured it to serve the real KAYVORA site over HTTPS.

### Avoidance Rules / Avoidance Rules

1. **Do not scan a Cloudflare proxy hostname as origin evidence**: Use an honest DNS-only scanning hostname that serves the production-equivalent site.
2. **Harden every public listener on a shared IP**: A different site's port can affect the ASV result for the same source IP.
3. **Do not trust proxied workstation TCP checks**: Use an independent public scanner or ASV pre-scan for final port evidence.
4. **Back up before system changes**: Save systemd and firewalld state before changing service binding or firewall rules.
5. **Preserve approved SSH access**: Never remove the maintenance path while hardening unrelated ports.

### Verification Evidence

- `systemctl is-active nginx sshd makelora.service geranoveltis-checkout.service orsenva.service`: active after hardening.
- `ss -lntp`: Node `3000` and `3002` bind only to `127.0.0.1`; public listeners are `22`, `80`, and `443`.
- `firewall-cmd --zone=public --list-rich-rules`: explicit IPv4/IPv6 drops for `3002` and `3389`.
- `https://scan.orscmakeyon.com/checkout`: direct Nginx response with KAYVORA CSP; certificate subject is `scan.orscmakeyon.com`.
- `nginx -t`: passed before each Nginx reload.
## 2026-10-12 GitHub Backup Before Local Project Removal

### Core Error Records

- The repository remote already existed, but its main branch did not contain the Alibaba migration and retired-payment changes still present in the worktree. Existing GitHub access alone did not prove a current backup.
- Ordinary Git ignores hide export archives, screenshots, and the older sibling deployment copy; pushing source alone would have lost those files during the requested local cleanup.
- An initial PowerShell filename-filter regex had incorrect backslash escaping. Replaced that incomplete scan with a Python recursive file/archive scan and per-file hashing.
- Locally available SSH keys did not authenticate to the documented Alibaba host. Do not confuse a preserved key file with verified server access.

### Correct Solution

- Preserve the current source on private repository main and a dated backup tag.
- Archive all non-cache project files from web2 and the explicitly authorized web2-deploy-build sibling, audit credential markers including nested archives, and publish as private GitHub Release attachments.
- Exclude node_modules, .next, Git internals, and rebuildable cache files. Keep SSH/GitHub credentials only in their existing local credential stores.
- Gate local deletion on a fresh remote clone compared against every Git blob and a downloaded release attachment compared by SHA-256 and per-file manifest.

```powershell
git push origin HEAD:main
gh release download backup-2026-10-12 --repo samsusan936602-pixel/web2 --dir recovered-backup
Get-FileHash recovered-backup\project-files.zip -Algorithm SHA256
```

### Avoidance Rules

1. Compare local and remote commits and include uncommitted files before declaring a backup current.
2. Inventory ignored files and sibling deployment copies; confirm sibling cleanup scope explicitly.
3. Inspect nested archives for credentials and verify downloaded backups before deleting original data.
4. Resolve absolute deletion paths, reject reparse points, and use native PowerShell LiteralPath removal within the exact authorized directories.
5. Document static-export limitations, separate source changes from deployment, and report failed SSH authentication accurately.

### Verification Evidence

- npm test: 133 passing tests.
- npm run test:storefront: 131 products, 9 policy links, clean public copy.
- npm run test:aliexpress: 1 passing test.
- npm run typecheck: passed.
- gh api repos/samsusan936602-pixel/web2: private, default branch main.
- Backup manifest contains SHA-256 hashes for every non-cache archived file; final remote/download/deletion evidence is retained in local maintenance information after verification.