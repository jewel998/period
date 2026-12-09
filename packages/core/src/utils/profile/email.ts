const MAX_EMAIL_LENGTH = 254;
const SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * The form of an email address that is stored and compared: trimmed and lower-case, nothing else.
 * Dots and "+" tags are NOT altered. The security rules compare against the address in the Google
 * sign-in token, so the person must type that exact address.
 */
export function normalizeEmail(input: string): string {
  return input.trim().toLowerCase();
}

/** A cheap shape check for a form. It does not prove the address exists. */
export function isPlausibleEmail(input: string): boolean {
  const email = normalizeEmail(input);
  return email.length <= MAX_EMAIL_LENGTH && SHAPE.test(email);
}

export function sameEmail(a: string, b: string): boolean {
  return normalizeEmail(a) === normalizeEmail(b);
}
