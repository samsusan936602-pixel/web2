import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  DEMO_PROFILE_STORAGE_KEY,
  DEMO_SESSION_STORAGE_KEY,
  buildDemoAuthResult,
  validateDemoAuthInput
} from '../../src/lib/demo-commerce.mjs';

test('demo auth validation rejects missing fields, invalid email, and short passwords', () => {
  const emptyRegister = validateDemoAuthInput('register', {});
  assert.equal(emptyRegister.ok, false);
  assert.deepEqual(emptyRegister.errors, {
    firstName: 'Enter your first name.',
    lastName: 'Enter your last name.',
    email: 'Enter a valid email address.',
    password: 'Use at least 8 characters.',
    confirmPassword: 'Confirm the password.'
  });

  const invalidLogin = validateDemoAuthInput('login', {
    email: 'not-an-email',
    password: 'short'
  });
  assert.equal(invalidLogin.ok, false);
  assert.equal(invalidLogin.errors.email, 'Enter a valid email address.');
  assert.equal(invalidLogin.errors.password, 'Use at least 8 characters.');
});

test('demo auth result stores profile and session data without credential fields', () => {
  const result = buildDemoAuthResult('register', {
    firstName: 'Mira',
    lastName: 'Sol',
    email: 'Style@Example.com',
    password: 'demo-passphrase',
    confirmPassword: 'demo-passphrase'
  });

  assert.equal(DEMO_PROFILE_STORAGE_KEY, 'kayvora-demo-profile-v1');
  assert.equal(DEMO_SESSION_STORAGE_KEY, 'kayvora-demo-session-v1');
  assert.equal(result.ok, true);
  assert.deepEqual(result.profile, {
    firstName: 'Mira',
    lastName: 'Sol',
    email: 'style@example.com'
  });
  assert.equal(result.session.mode, 'customer');
  assert.equal(result.session.email, 'style@example.com');
  assert.equal(result.session.label, 'Account session active');

  const serialized = JSON.stringify(result);
  for (const forbidden of ['demo-passphrase', 'password', 'credential', 'hash']) {
    assert.equal(serialized.includes(forbidden), false, `${forbidden} must not be persisted in demo auth data`);
  }
});

test('auth and account UI source uses demo storage keys with enabled fields and logout', () => {
  const sources = [
    readFileSync('src/components/DemoAuthClient.tsx', 'utf8'),
    readFileSync('src/components/DemoAccountClient.tsx', 'utf8'),
    readFileSync('src/app/login/page.tsx', 'utf8'),
    readFileSync('src/app/register/page.tsx', 'utf8'),
    readFileSync('src/app/account/page.tsx', 'utf8')
  ].join('\n');

  assert.match(sources, /DEMO_PROFILE_STORAGE_KEY/);
  assert.match(sources, /DEMO_SESSION_STORAGE_KEY/);
  assert.match(sources, /sessionStorage\.setItem/);
  assert.match(sources, /localStorage\.setItem/);
  assert.match(sources, /Account session active/);
  assert.match(sources, /Log out/);
  assert.match(sources, /Order records appear here when purchases are associated with the account/);
  assert.doesNotMatch(sources, /<input disabled/);
  assert.doesNotMatch(sources, /fetch\(/);
});
