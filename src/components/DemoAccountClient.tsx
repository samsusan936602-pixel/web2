'use client';

import { useEffect, useState } from 'react';
import { DEMO_PROFILE_STORAGE_KEY, DEMO_SESSION_STORAGE_KEY } from '@/lib/demo-commerce.mjs';

type DemoProfile = {
  firstName?: string;
  lastName?: string;
  email?: string;
};

type DemoSession = {
  mode?: string;
  email?: string;
  label?: string;
};

function readJson<T>(storage: Storage, key: string): T | null {
  try {
    const parsed = JSON.parse(storage.getItem(key) || 'null');
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export default function DemoAccountClient() {
  const [profile, setProfile] = useState<DemoProfile | null>(null);
  const [session, setSession] = useState<DemoSession | null>(null);

  useEffect(() => {
    setProfile(readJson<DemoProfile>(window.localStorage, DEMO_PROFILE_STORAGE_KEY));
    setSession(readJson<DemoSession>(window.sessionStorage, DEMO_SESSION_STORAGE_KEY));
  }, []);

  function logout() {
    window.sessionStorage.removeItem(DEMO_SESSION_STORAGE_KEY);
    setSession(null);
  }

  const displayName = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ');
  const email = profile?.email || session?.email || '';

  return (
    <section className="account-layout">
      <div className="commerce-panel account-hero demo-commerce-panel">
        <span className="contract-label">customer account</span>
        <h1>Account center</h1>
        {session ? (
          <>
            <p className="demo-success" role="status">Account session active</p>
            <div className="demo-profile-card">
              <span>Customer profile</span>
              <strong>{displayName || 'KAYVORA guest'}</strong>
              {email ? <em>{email}</em> : null}
            </div>
            <div className="account-actions">
              <button type="button" className="secondary" onClick={logout}>
                Log out
              </button>
              <a className="primary" href="/checkout">Continue to checkout</a>
            </div>
          </>
        ) : (
          <>
            <p>
              Sign in to review profile details, order history, saved preferences, and checkout handoff states.
            </p>
            <div className="account-actions">
              <a className="primary" href="/login">Log in</a>
              <a className="secondary" href="/register">Create account</a>
            </div>
          </>
        )}
      </div>
      <aside className="commerce-panel account-menu">
        <a href="/account/orders">Order history</a>
        <span>Order records appear here when purchases are associated with the account.</span>
        <span>Saved addresses and profile preferences should be reviewed before checkout.</span>
      </aside>
    </section>
  );
}
