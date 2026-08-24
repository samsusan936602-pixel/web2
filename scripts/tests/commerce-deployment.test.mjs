import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('deployment config proxies checkout, order, and webhook routes to loopback', () => {
  const nginx = readFileSync('deploy/nginx/kayvora-commerce.conf', 'utf8');
  for (const path of [
    '/api/checkout/',
    '/api/orders/',
    '/api/webhooks/authorize-net'
  ]) {
    assert.equal(nginx.includes(path), true, `${path} must be proxied`);
  }
  assert.match(nginx, /proxy_pass\s+http:\/\/127\.0\.0\.1:4320/);
  assert.match(nginx, /client_max_body_size\s+64k/);
  assert.match(nginx, /js\.stripe\.com/);
  assert.match(nginx, /checkout\.stripe\.com/);
  assert.match(nginx, /jstest\.authorize\.net/);
  assert.match(nginx, /js\.authorize\.net/);
  assert.match(
    nginx,
    /script-src[^;]*'unsafe-inline'[^;]*https:\/\/js\.stripe\.com/,
    'static Next.js bootstrap scripts and Stripe.js must be allowed'
  );
  assert.match(
    nginx,
    /frame-src[^;]*https:\/\/js\.stripe\.com[^;]*https:\/\/checkout\.stripe\.com/,
    'Stripe embedded checkout iframe origins must be allowed'
  );
  assert.match(
    nginx,
    /location\s+=\s+\/api\/webhooks\/authorize-net[\s\S]*limit_except\s+POST/,
    'the public webhook endpoint must reject non-POST methods at Nginx'
  );
});

test('prelaunch Nginx config exposes only the signed Authorize.Net webhook', () => {
  const nginx = readFileSync(
    'deploy/nginx/kayvora-authorize-webhook.conf',
    'utf8'
  );
  assert.match(nginx, /location\s+=\s+\/api\/webhooks\/authorize-net/);
  assert.match(nginx, /limit_except\s+POST/);
  assert.match(nginx, /proxy_pass\s+http:\/\/127\.0\.0\.1:4320/);
  assert.doesNotMatch(nginx, /\/api\/checkout/);
  assert.doesNotMatch(nginx, /\/api\/orders/);
});

test('systemd service loads SSM secrets, migrates, and runs as an unprivileged user', () => {
  const service = readFileSync('deploy/systemd/kayvora-commerce.service', 'utf8');
  assert.match(service, /User=kayvora/);
  assert.match(service, /load-ssm-env\.mjs/);
  assert.match(service, /commerce:migrate/);
  assert.match(service, /commerce:serve/);
  assert.match(service, /NoNewPrivileges=true/);
  assert.doesNotMatch(service, /AUTHORIZENET_TRANSACTION_KEY=/);
});

test('temporary local deployment uses a root-managed environment file without SSM', () => {
  const service = readFileSync(
    'deploy/systemd/kayvora-commerce-local.service',
    'utf8'
  );
  assert.match(service, /User=kayvora/);
  assert.match(service, /EnvironmentFile=\/etc\/kayvora\/commerce\.env/);
  assert.match(service, /commerce:migrate/);
  assert.match(service, /commerce:serve/);
  assert.match(service, /NoNewPrivileges=true/);
  assert.doesNotMatch(service, /load-ssm-env/);
  assert.doesNotMatch(service, /AUTHORIZENET_TRANSACTION_KEY=/);
});

test('credential installer validates production credentials before updating the root env file', () => {
  const script = readFileSync(
    'deploy/scripts/set-authorize-credentials.sh',
    'utf8'
  );
  assert.match(script, /read\s+-r\s+-s/);
  assert.match(script, /authenticateTestRequest/);
  assert.match(script, /api\.authorize\.net\/xml\/v1\/request\.api/);
  assert.match(script, /install\s+-o\s+root\s+-g\s+root\s+-m\s+0600/);
  assert.match(script, /systemctl\s+restart\s+kayvora-commerce\.service/);
  assert.doesNotMatch(script, /set\s+-x/);
});
