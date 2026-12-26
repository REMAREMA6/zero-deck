'use client';

import Link from 'next/link';
import { AuthCard, OneFieldForm, postEmailAction, useLinkToken } from '../../components/EmailForm';

export default function ResetPage() {
  const token = useLinkToken();
  return (
    <AuthCard title="Choose a new password.">
      {token ? (
        <OneFieldForm
          label="New password (8 to 128 characters)"
          type="password"
          button="Change password"
          done="Your password was changed. Sign in with the new one."
          submit={(newPassword) => postEmailAction('reset', { token, newPassword })}
        />
      ) : token === '' ? (
        <p className="auth-copy">
          Open the link from your email, or{' '}
          <Link className="auth-inline-link" href="/recover">
            request a new one
          </Link>
          .
        </p>
      ) : null}
    </AuthCard>
  );
}
