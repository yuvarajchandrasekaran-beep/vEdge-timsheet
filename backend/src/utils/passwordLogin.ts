// Password sign-in can be turned off (PASSWORD_LOGIN_ENABLED=false) so a deployment signs people in
// with Google only. Every account starts with the same default password (routes/users.ts) and there
// is no way yet to change it, so wherever real people sign in, that one password would open every
// account (and, inside the Vivid Express container, Expense Reporting too). Unset, it stays on, so
// local and demo setups sign in with the demo accounts' password as before.
export function passwordLoginEnabled(): boolean {
  const value = (process.env.PASSWORD_LOGIN_ENABLED ?? "").trim().toLowerCase();
  return !["false", "0", "off", "no"].includes(value);
}

// With password sign-in off, a few accounts can still sign in with a password: those listed in
// PASSWORD_LOGIN_ALLOWED_EMAILS (comma-separated), such as a shared administrator account with no
// Google mailbox. Each must have its own password: the default one is never accepted then.
export function passwordLoginAllowedEmails(): Set<string> {
  return new Set(
    (process.env.PASSWORD_LOGIN_ALLOWED_EMAILS ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean)
  );
}

export function canSignInWithPassword(email: string): boolean {
  return passwordLoginEnabled() || passwordLoginAllowedEmails().has(email.trim().toLowerCase());
}
