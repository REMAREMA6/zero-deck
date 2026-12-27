'use client';

import { useState } from 'react';
import { AuthCard, OneFieldForm, postEmailAction, useLinkToken } from '../../components/EmailForm';

export default function VerifyPage() {
  const token = useLinkToken();
  const [message, setMessage] = useState('');
  const [verified, setVerified] = useState(false);

  async function verify() {
    const problem = await postEmailAction('verify', { token });
    setVerified(!problem);
    setMessage(problem ?? 'Your email is verified.');
  }

  return (
    <AuthCard title="Verify your email.">
      {message ? (
        <p className="auth-copy" role="status">
          {message}
        </p>
      ) : null}
      {token && !verified ? (
        // A button, so that mail scanners opening the link do not use it up.
        <button className="auth-submit" type="button" onClick={() => void verify()}>
          Verify this email
        </button>
      ) : null}
      {token === '' ? (
        <OneFieldForm
          label="Email"
          type="email"
          button="Send verification link"
          done="If that address needs verifying, a link is on its way."
          submit={(email) => postEmailAction('request-verification', { email })}
        />
      ) : null}
    </AuthCard>
  );
}
