/**
 * @file disposable-domains.js
 * @summary Curated list of disposable/temporary email domains (D3).
 *          Used by validation.js to reject addresses such as leandro@leandro.com.
 *          Kept locally with no external dependency.
 */

export const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "guerrillamail.com",
  "10minutemail.com",
  "tempon.email",
  "temp-mail.org",
  "throwawaymail.com",
  "yopmail.com",
  "getnada.com",
  "trashmail.com",
  "fakeinbox.com",
  "sharklasers.com",
  "maildrop.cc",
  "dispostable.com",
  "mintemail.com",
  "mailcatch.com",
  "spambog.com",
  "tempinbox.com",
  "leandro.com",
  "example.com",
  "test.com",
  "domain.com",
  "seuemail.com",
]);

/**
 * Checks whether an email domain is disposable or invalid.
 * @param {string} email Complete email address.
 * @returns {boolean} True when the domain is in the disposable list.
 */
export function isDisposableEmail(email) {
  const at = email.lastIndexOf("@");
  if (at < 0) return true;
  const domain = email
    .slice(at + 1)
    .toLowerCase()
    .trim();
  if (!domain.includes(".")) return true;
  if (DISPOSABLE_DOMAINS.has(domain)) return true;
  const local = email.slice(0, at).toLowerCase().trim();
  if (domain === `${local}.com`) return true;
  return false;
}
