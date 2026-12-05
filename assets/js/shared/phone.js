/**
 * @file phone.js
 * @summary Phone mask: digits only with automatic formatting.
 *          Final format (11 complete digits): (31) 9 1234-1234.
 *          Intermediate values are displayed progressively while the number
 *          is being typed until it is complete.
 */

/**
 * Extracts only the digits from a string.
 * @param {string} value Input text.
 * @returns {string} Digits only.
 */
export function onlyDigits(value) {
  return (value || "").replace(/\D+/g, "");
}

/**
 * Formats a digit string using the Brazilian phone pattern.
 * Maximum of 11 digits. A complete 11-digit number is displayed as
 * `(DDD) 9 XXXX-XXXX`, for example `(31) 9 1234-1234`.
 * A 10-digit landline is displayed as `(DDD) XXXX-XXXX`.
 * @param {string} value Raw typed text.
 * @returns {string} Formatted text (or an empty string).
 */
export function maskPhone(value) {
  const digits = onlyDigits(value).slice(0, 11);
  const len = digits.length;
  if (len === 0) return "";
  if (len <= 2) return `(${digits}`;

  const ddd = digits.slice(0, 2);
  const rest = digits.slice(2);

  // 3..6 digits: (DDD) plus the beginning of the number (with the "9" prefix)
  if (len <= 6) return `(${ddd}) ${rest}`;

  // 7..10 digits (8-digit landline): (DDD) XXXX-XXXX with a hyphen
  if (len <= 10) return `(${ddd}) ${rest.slice(0, 4)}-${rest.slice(4)}`;

  // 11 digits (mobile with the ninth digit): (DDD) 9 XXXX-XXXX — complete format
  return `(${ddd}) ${rest.slice(0, 1)} ${rest.slice(1, 5)}-${rest.slice(5)}`;
}

/**
 * Formats a complete phone number (10 or 11 digits) for display,
 * used server-side when building the email. It does not validate; it only
 * formats when 10 or 11 digits are present. Otherwise, it returns the digits.
 * @param {string} digits Sanitized digits only.
 * @returns {string} Formatted phone number.
 */
export function formatPhoneForDisplay(digits) {
  const d = (digits || "").replace(/\D+/g, "").slice(0, 11);
  if (d.length === 11) {
    return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}-${d.slice(7)}`;
  }
  if (d.length === 10) {
    return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  }
  return d;
}

/**
 * Validates that the phone (after removing the mask) has 10 or 11 digits.
 * @param {string} value Masked text.
 * @returns {{ valid: boolean, message: string }} Validation result.
 */
export function validatePhone(value) {
  const digits = onlyDigits(value);
  if (digits.length === 0) {
    return { valid: false, message: "Telefone é obrigatório." };
  }
  if (digits.length < 10 || digits.length > 11) {
    return {
      valid: false,
      message: "Telefone inválido. Use o formato (31) 9 1234-1234.",
    };
  }
  return { valid: true, message: "" };
}
