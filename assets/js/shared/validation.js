/**
 * @file validation.js
 * @summary Contact-form validation: email (D3), textarea and required fields.
 */

import { isDisposableEmail } from "./disposable-domains.js";

// Email format regex (RFC-ish, sufficient for client-side validation).
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Validates that an email is acceptable: format + domain + not disposable (D3).
 * @param {string} email Email to validate.
 * @returns {{ valid: boolean, message: string }} Validation result.
 */
export function validateEmail(email) {
  const value = (email || "").trim();
  if (!value) return { valid: false, message: "E-mail é obrigatório." };
  if (!EMAIL_RE.test(value)) {
    return { valid: false, message: "Formato de e-mail inválido." };
  }
  if (isDisposableEmail(value)) {
    return {
      valid: false,
      message: "Por favor, use um provedor de e-mail válido.",
    };
  }
  return { valid: true, message: "" };
}

/**
 * Validates that a required text field is filled and within the limit.
 * @param {string} value Field value.
 * @param {number} max Maximum allowed length.
 * @param {string} label Human-readable field label.
 * @returns {{ valid: boolean, message: string }} Validation result.
 */
export function validateRequired(value, max, label) {
  const v = (value || "").trim();
  if (!v) return { valid: false, message: `${label} é obrigatório.` };
  if (v.length > max)
    return {
      valid: false,
      message: `${label} excede o limite de ${max} caracteres.`,
    };
  return { valid: true, message: "" };
}

/**
 * Updates the textarea character counter.
 * @param {HTMLTextAreaElement} textarea Textarea element.
 * @param {HTMLElement} counter Counter element.
 * @param {number} max Maximum length.
 */
export function updateCounter(textarea, counter, max) {
  const len = textarea.value.length;
  counter.textContent = `${len} / ${max}`;
  counter.style.color = len > max ? "var(--danger)" : "var(--muted)";
}
