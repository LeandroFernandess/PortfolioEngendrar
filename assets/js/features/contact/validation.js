/**
 * @file features/contact/validation.js
 * @summary Field-level validation helpers for the contact form.
 */

import { validatePhone } from "../../shared/phone.js";
import { validateEmail, validateRequired } from "../../shared/validation.js";

/**
 * Maximum message length accepted by the contact form.
 * @type {number}
 */
export const MESSAGE_MAX = 500;

/**
 * Applies a validation result to a field and its error message.
 * @param {HTMLElement} input Validated field.
 * @param {HTMLElement} errorEl Error element.
 * @param {{ valid: boolean, message: string }} result Validation result.
 * @returns {void}
 */
export function applyFieldError(input, errorEl, result) {
  errorEl.textContent = result.message || "";
  input.setAttribute("aria-invalid", String(!result.valid));
}

/**
 * Validates every contact field at once.
 * @param {Record<string, HTMLInputElement|HTMLTextAreaElement>} fields Fields.
 * @param {Record<string, HTMLElement>} errors Error elements.
 * @returns {boolean} True when all fields are valid.
 */
export function validateAll(fields, errors) {
  const companyResult = validateRequired(
    fields.company.value,
    120,
    "Empresa / Pessoa física",
  );
  applyFieldError(fields.company, errors.company, companyResult);

  const phoneResult = validatePhone(fields.phone.value);
  applyFieldError(fields.phone, errors.phone, phoneResult);

  const emailResult = validateEmail(fields.email.value);
  applyFieldError(fields.email, errors.email, emailResult);

  const messageResult = validateRequired(
    fields.message.value,
    MESSAGE_MAX,
    "Mensagem",
  );
  applyFieldError(fields.message, errors.message, messageResult);

  return (
    companyResult.valid &&
    phoneResult.valid &&
    emailResult.valid &&
    messageResult.valid
  );
}
