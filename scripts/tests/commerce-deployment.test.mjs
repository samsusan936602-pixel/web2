import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('KAYVORA Nginx configuration is a static site without payment proxying', () => {
  const nginx = readFileSync('deploy/nginx/kayvora-commerce.conf', 'utf8');

  assert.match(nginx, /root\s+\/var\/www\/kayvora\/current/);
  assert.match(nginx, /try_files\s+\$uri\.html\s+\$uri\s+\$uri\/\s+=404/);
  assert.match(nginx, /Content-Security-Policy/);
  for (const forbidden of [
    'stripe.com',
    'authorize.net',
    '/api/checkout/',
    '/api/orders/',
    '/api/webhooks/',
    'proxy_pass'
  ]) {
    assert.equal(nginx.includes(forbidden), false, `${forbidden} must not remain in KAYVORA static deployment`);
  }
});

test('legacy KAYVORA payment service is not enabled by the local service definition', () => {
  const service = readFileSync('deploy/systemd/kayvora-commerce-local.service', 'utf8');

  assert.match(service, /ConditionPathExists=false/);
  assert.doesNotMatch(service, /commerce:serve/);
  assert.doesNotMatch(service, /EnvironmentFile=\/etc\/kayvora\/commerce\.env/);
});

test('KAYVORA source and dependency manifest do not retain the retired Stripe channel', () => {
  const packageJson = JSON.parse(readFileSync('package.json', 'utf8'));
  const sources = [
    'server/commerce-api.mjs',
    'server/commerce/api.mjs',
    'server/commerce/email.mjs'
  ].map((path) => readFileSync(path, 'utf8'));

  for (const dependency of ['stripe', '@stripe/react-stripe-js', '@stripe/stripe-js']) {
    assert.equal(Boolean(packageJson.dependencies?.[dependency]), false, `${dependency} must be removed`);
  }
  for (const source of sources) {
    assert.equal(/stripe/i.test(source), false, 'KAYVORA server source must not reference the retired provider');
  }
});
