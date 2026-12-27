import { PasswordPolicyRejectedError, type PasswordPolicy } from './account-registration.js';

/** Length-only rule, as NIST SP 800-63B advises. */
export const defaultPasswordPolicy: PasswordPolicy = {
  assertAccepted(password) {
    const length = [...password].length;
    if (length < 8 || length > 128) throw new PasswordPolicyRejectedError();
  },
};
