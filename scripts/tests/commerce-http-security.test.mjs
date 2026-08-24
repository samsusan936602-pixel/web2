import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  createSlidingWindowRateLimiter,
  validateRequestOrigin
} from '../../server/commerce-api.mjs';

test('commerce API accepts only the configured storefront origin for browser mutations', () => {
  const allowed = new Set(['https://orscmakeyon.com', 'https://www.orscmakeyon.com']);
  assert.equal(validateRequestOrigin('https://orscmakeyon.com', allowed), true);
  assert.equal(validateRequestOrigin('https://www.orscmakeyon.com', allowed), true);
  assert.equal(validateRequestOrigin('https://evil.example', allowed), false);
  assert.equal(validateRequestOrigin('', allowed), false);
});

test('rate limiter blocks requests above the configured per-IP window', () => {
  let timestamp = 1000;
  const allow = createSlidingWindowRateLimiter({
    limit: 2,
    windowMs: 1000,
    now: () => timestamp
  });

  assert.equal(allow('203.0.113.10'), true);
  assert.equal(allow('203.0.113.10'), true);
  assert.equal(allow('203.0.113.10'), false);
  timestamp = 2001;
  assert.equal(allow('203.0.113.10'), true);
});
