/**
 * @file features/contact/index.js
 * @summary Initializes the contact form, validation, mask, counter and submit flow.
 */

import { qs } from "../../shared/dom.js";
import { maskPhone, onlyDigits, validatePhone } from "../../shared/phone.js";
import {
  updateCounter,
  validateEmail,
  validateRequired,
} from "../../shared/validation.js";
import { applyFieldError, MESSAGE_MAX, validateAll } from "./validation.js";
import { sendContact } from "./submit.js";

/**
 * Initializes the contact form: phone mask, validation, counter and submit.
 * @returns {void}
 */
export function initForm() {
  const form = /** @type {HTMLFormElement|null} */ (qs("#contact-form"));
  if (!form) return;

  /** @type {Record<string, HTMLInputElement|HTMLTextAreaElement>} */
  const fields = {
    company: qs("#company", form),
    phone: qs("#phone", form),
    email: qs("#email", form),
    message: qs("#message", form),
  };
  /** @type {Record<string, HTMLElement>} */
  const errors = {
    company: qs("#company-error", form),
    phone: qs("#phone-error", form),
    email: qs("#email-error", form),
    message: qs("#message-error", form),
  };
  const counter = qs("#message-counter", form);
  const submit = /** @type {HTMLButtonElement} */ (qs("#contact-submit", form));
  const status = qs("#contact-status", form);

  fields.phone.addEventListener("input", () => {
    fields.phone.value = maskPhone(fields.phone.value);
    const result = validatePhone(fields.phone.value);
    applyFieldError(fields.phone, errors.phone, result);
  });

  fields.email.addEventListener("blur", () =>
    applyFieldError(
      fields.email,
      errors.email,
      validateEmail(fields.email.value),
    ),
  );
  fields.company.addEventListener("blur", () =>
    applyFieldError(
      fields.company,
      errors.company,
      validateRequired(fields.company.value, 120, "Empresa / Pessoa física"),
    ),
  );
  fields.message.addEventListener("blur", () =>
    applyFieldError(
      fields.message,
      errors.message,
      validateRequired(fields.message.value, MESSAGE_MAX, "Mensagem"),
    ),
  );

  fields.message.addEventListener("input", () =>
    updateCounter(fields.message, counter, MESSAGE_MAX),
  );

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateAll(fields, errors)) {
      status.textContent = "Por favor, corrija os campos destacados.";
      status.className = "form-status error";
      return;
    }
    sendContact(
      {
        company: fields.company.value.trim(),
        phone: onlyDigits(fields.phone.value),
        email: fields.email.value.trim(),
        message: fields.message.value.trim(),
      },
      submit,
      status,
    ).then(() => {
      if (!status.classList.contains("error")) {
        form.reset();
        updateCounter(fields.message, counter, MESSAGE_MAX);
      }
    });
  });
}
