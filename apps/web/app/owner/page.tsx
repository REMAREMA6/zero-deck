'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';

export default function OwnerPage() {
  const [linkChecking, setLinkChecking] = useState<boolean | null>(null);
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('Checking access…');

  useEffect(() => {
    void fetch('/api/owner', { cache: 'no-store' }).then(async (response) => {
      if (!response.ok) {
        setMessage('This page is for the ZeroDeck owner. Sign in with the owner account.');
        return;
      }
      setLinkChecking((await response.json()).linkChecking);
      setMessage('');
    });
  }, []);

  async function change(body: object, done: string): Promise<boolean> {
    const response = await fetch('/api/owner', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    const payload = await response.json().catch(() => null);
    setMessage(response.ok ? done : (payload?.error?.message ?? 'The change was not saved.'));
    return response.ok;
  }

  async function setPro(event: FormEvent, pro: boolean) {
    event.preventDefault();
    await change({ email, pro }, pro ? `${email} now has Pro.` : `${email} no longer has Pro.`);
  }

  return (
    <main className="shell auth-shell">
      <header className="topbar">
        <Link className="wordmark" href="/">
          <span className="wordmark-mark" aria-hidden="true">
            Z
          </span>
          <span>zerodeck</span>
        </Link>
        <Link className="topbar-action" href="/security">
          Security workspace
        </Link>
      </header>
      <section className="auth-card">
        <p className="eyebrow">OWNER</p>
        <h1>Pro and link checking.</h1>
        {message ? <p role="status">{message}</p> : null}
        {linkChecking === null ? null : (
          <>
            <p className="auth-copy">Link checking is {linkChecking ? 'on' : 'off'}.</p>
            <button
              className="auth-submit"
              type="button"
              onClick={async () => {
                const next = !linkChecking;
                const saved = await change(
                  { linkChecking: next },
                  `Link checking is now ${next ? 'on' : 'off'}.`,
                );
                if (saved) setLinkChecking(next);
              }}
            >
              Turn link checking {linkChecking ? 'off' : 'on'}
            </button>
            <form
              method="post"
              className="auth-form"
              onSubmit={(event) => void setPro(event, true)}
            >
              <label htmlFor="pro-email">User email</label>
              <input
                id="pro-email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <button className="auth-submit" type="submit">
                Give Pro
              </button>
              <button
                className="auth-submit"
                type="button"
                disabled={!email}
                onClick={(event) => void setPro(event, false)}
              >
                Remove Pro
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}
