'use client';

import { useState } from 'react';
import {
  DEMO_PROFILE_STORAGE_KEY,
  DEMO_SESSION_STORAGE_KEY,
  buildDemoAuthResult,
  validateDemoAuthInput
} from '@/lib/demo-commerce.mjs';

type AuthMode = 'login' | 'register';
type FieldErrors = Record<string, string>;
type DemoAuthResult = {
  ok: boolean;
  errors?: FieldErrors;
  profile?: unknown;
  session?: unknown;
};

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

const initialForm: FormState = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirmPassword: ''
};

export default function DemoAuthClient({ mode }: { mode: AuthMode }) {
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState('');

  const isRegister = mode === 'register';
  const heading = isRegister ? 'Create an account' : 'Account login';
  const actionLabel = isRegister ? 'Create account' : 'Log in';

  function updateField(name: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateDemoAuthInput(mode, form) as unknown as { ok: boolean; errors: FieldErrors };
    if (!validation.ok) {
      setErrors(validation.errors);
      setMessage('');
      return;
    }

    const result = buildDemoAuthResult(mode, form) as DemoAuthResult;
    if (!result.ok) {
      setErrors(result.errors || {});
      setMessage('');
      return;
    }

    window.sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(result.session));
    if (isRegister) {
      window.localStorage.setItem(DEMO_PROFILE_STORAGE_KEY, JSON.stringify(result.profile));
    }
    setErrors({});
    setMessage('Account session active.');
  }

  return (
    <section className="commerce-panel auth-panel demo-commerce-panel">
      <span className="contract-label">customer account</span>
      <h1>{heading}</h1>
      <p>
        Use this form to access account features, order history, saved preferences, and checkout details.
      </p>
      <form className="commerce-form" onSubmit={submit} noValidate>
        {isRegister ? (
          <div className="commerce-field-grid">
            <label>
              First name
              <input
                name="firstName"
                autoComplete="given-name"
                value={form.firstName}
                onChange={(event) => updateField('firstName', event.target.value)}
                aria-invalid={Boolean(errors.firstName)}
              />
              {errors.firstName ? <span className="field-error">{errors.firstName}</span> : null}
            </label>
            <label>
              Last name
              <input
                name="lastName"
                autoComplete="family-name"
                value={form.lastName}
                onChange={(event) => updateField('lastName', event.target.value)}
                aria-invalid={Boolean(errors.lastName)}
              />
              {errors.lastName ? <span className="field-error">{errors.lastName}</span> : null}
            </label>
          </div>
        ) : null}
        <label>
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(event) => updateField('email', event.target.value)}
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email ? <span className="field-error">{errors.email}</span> : null}
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            value={form.password}
            onChange={(event) => updateField('password', event.target.value)}
            aria-invalid={Boolean(errors.password)}
          />
          {errors.password ? <span className="field-error">{errors.password}</span> : null}
        </label>
        {isRegister ? (
          <label>
            Confirm password
            <input
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={(event) => updateField('confirmPassword', event.target.value)}
              aria-invalid={Boolean(errors.confirmPassword)}
            />
            {errors.confirmPassword ? <span className="field-error">{errors.confirmPassword}</span> : null}
          </label>
        ) : null}
        <button type="submit" className="primary wide">
          {actionLabel}
        </button>
        {message ? <p className="demo-success" role="status">{message}</p> : null}
        <p className="contract-note">
          Passwords should never be sent through customer care or entered outside the account form.
        </p>
      </form>
      <a className="text-link" href={isRegister ? '/login' : '/register'}>
        {isRegister ? 'Use login' : 'Create account'}
      </a>
    </section>
  );
}
