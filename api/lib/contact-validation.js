/**
 * @file api/lib/contact-validation.js
 * @summary Validates and normalizes the public contact payload.
 */

const EMAIL_RE =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/;
const MAX_EMAIL_LENGTH = 500;
const MESSAGE_MAX = 500;
const PHONE_MIN = 10;
const PHONE_MAX = 11;

const DISPOSABLE_DOMAINS = new Set([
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
  "example.com",
  "test.com",
  "domain.com",
  "seuemail.com",
]);

/**
 * Checks whether the email domain is disposable or invalid.
 * @param {string} email Validated email address.
 * @returns {boolean} True when disposable.
 */
function isDisposableEmail(email) {
  const at = email.lastIndexOf("@");
  if (at < 0) return true;
  const domain = email.slice(at + 1).toLowerCase();
  if (!domain.includes(".")) return true;
  if (DISPOSABLE_DOMAINS.has(domain)) return true;
  const local = email.slice(0, at).toLowerCase();
  if (domain === `${local}.com`) return true;
  return false;
}

/**
 * Validates the contact form body while preserving the public API messages.
 * @param {object} body Parsed request body.
 * @returns {{honeypot?: true, error?: {status: number, message: string}, value?: {company: string, phone: string, email: string, message: string}}}
 */
function validateContactPayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: { status: 400, message: "Corpo da requisição inválido." } };
  }
  if (body.website) return { honeypot: true };

  const company = String(body.company ?? "").trim();
  const phone = String(body.phone || "").replace(/\D+/g, "");
  const email = String(body.email || "")
    .trim()
    .toLowerCase();
  const message = String(body.message ?? "").trim();

  if (
    !company ||
    company.length < 2 ||
    company.length > 120 ||
    /[\x00-\x1f\x7f]/.test(company)
  ) {
    return {
      error: { status: 400, message: "Informe uma empresa ou nome válido." },
    };
  }
  if (phone.length < PHONE_MIN || phone.length > PHONE_MAX) {
    return {
      error: {
        status: 400,
        message: "Telefone inválido. Use o formato (31) 9 1234-1234.",
      },
    };
  }
  if (!email || email.length > MAX_EMAIL_LENGTH || !EMAIL_RE.test(email)) {
    return { error: { status: 400, message: "E-mail inválido." } };
  }
  if (isDisposableEmail(email)) {
    return {
      error: {
        status: 400,
        message: "Por favor, use um provedor de e-mail válido.",
      },
    };
  }
  if (!message || message.length < 5 || message.length > MESSAGE_MAX) {
    return {
      error: {
        status: 400,
        message: `Mensagem inválida (máximo ${MESSAGE_MAX} caracteres).`,
      },
    };
  }

  return { value: { company, phone, email, message } };
}

module.exports = { MESSAGE_MAX, validateContactPayload };
