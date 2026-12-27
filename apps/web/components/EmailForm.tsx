'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';

export async function postEmailAction(action: string, body: object): Promise<string | null> {
  try {
    const response = await fetch(`/api/email/${action}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (response.ok) return null;
    const payload = await response.json().catch(() => null);
    return payload?.error?.message ?? 'The request could not be completed.';
  } catch {
    return 'The account service could not be reached. Try again later.';
  }
}

/** The token from the emailed link, which sits after "#". */
export function useLinkToken(): string | null {
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => {
    setToken(new URLSearchParams(window.location.hash.slice(1)).get('token') ?? '');
  }, []);
  return token;
}

export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="shell auth-shell">
      <header className="topbar">
        <Link className="wordmark" href="/">
          <span className="wordmark-mark" aria-hidden="true">
            Z
          </span>
          <span>zerodeck</span>
        </Link>
        <Link className="topbar-action" href="/login">
          Sign in
        </Link>
      </header>
      <section className="auth-card">
        <p className="eyebrow">ACCOUNT ACCESS</p>
        <h1>{title}</h1>
        {children}
      </section>
    </main>
  );
}

export function OneFieldForm({
  label,
  type,
  button,
  done,
  submit,
}: {
  label: string;
  type: 'email' | 'password';
  button: string;
  done: string;
  submit: (value: string) => Promise<string | null>;
}) {
  const [value, setValue] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  const [error, setError] = useState<string | null>(null);

  async function send(event: FormEvent) {
    event.preventDefault();
    setState('busy');
    const problem = await submit(value);
    setError(problem);
    setState(problem ? 'idle' : 'done');
  }

  if (state === 'done') {
    return (
      <div className="form-message success" role="status">
        {done}
      </div>
    );
  }
  return (
    <form method="post" className="auth-form" onSubmit={(event) => void send(event)}>
      <label htmlFor="one-field">{label}</label>
      <input
        id="one-field"
        type={type}
        required
        minLength={type === 'password' ? 8 : undefined}
        maxLength={type === 'password' ? 128 : undefined}
        autoComplete={type === 'password' ? 'new-password' : 'email'}
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      {error ? (
        <p className="form-message error" role="alert">
          {error}
        </p>
      ) : null}
      <button className="auth-submit" type="submit" disabled={state === 'busy'}>
        {state === 'busy' ? 'Sending…' : button}
      </button>
    </form>
  );
}
