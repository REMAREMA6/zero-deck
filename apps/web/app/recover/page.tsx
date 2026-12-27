'use client';

import { AuthCard, OneFieldForm, postEmailAction } from '../../components/EmailForm';

export default function RecoverPage() {
  return (
    <AuthCard title="Reset your password.">
      <p className="auth-copy">Only a verified email address can receive a reset link.</p>
      <OneFieldForm
        label="Email"
        type="email"
        button="Send reset link"
        done="If that address has a verified account, a reset link is on its way."
        submit={(email) => postEmailAction('request-reset', { email })}
      />
    </AuthCard>
  );
}
