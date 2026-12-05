/**
 * @file api/lib/contact-email.js
 * @summary Builds the Resend HTML and text email payloads for contact requests.
 */

const fs = require("node:fs");
const path = require("node:path");

const EMAIL_CSS_PATH = path.join(process.cwd(), "assets", "css", "email.css");

/**
 * Reads assets/css/email.css for injection as a <style> block in the email.
 * @returns {string} CSS content or an empty string.
 */
function readEmailCss() {
  try {
    return fs.readFileSync(EMAIL_CSS_PATH, "utf8");
  } catch (err) {
    console.warn(
      "[contact] email.css is unavailable:",
      err.code || err.message,
    );
    return "";
  }
}

/**
 * Escapes user-provided content before building the email HTML.
 * @param {*} value Value to escape.
 * @returns {string} Escaped value.
 */
function escapeHtml(value) {
  return String(value ?? "")
    .replace(
      /[<>&"']/g,
      (char) =>
        ({
          "<": "&lt;",
          ">": "&gt;",
          "&": "&amp;",
          '"': "&quot;",
          "'": "&#39;",
        })[char],
    )
    .trim();
}

/**
 * Formats a 10- or 11-digit phone number for the email.
 * @param {string} digits Digits only.
 * @returns {string} Formatted phone number.
 */
function formatPhoneForDisplay(digits) {
  const d = String(digits || "")
    .replace(/\D+/g, "")
    .slice(0, 11);
  if (d.length === 11) {
    return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}-${d.slice(7)}`;
  }
  if (d.length === 10) {
    return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  }
  return d;
}

/**
 * Builds the email HTML from the contact data.
 * It contains no inline style= attributes; all styling comes from classes in
 * assets/css/email.css, injected here through a <style> block.
 * @param {object} data Formatted data (phone already in display format).
 * @returns {string} Email HTML.
 */
function buildEmailHtml({ company, email, phone, message, sentAt }) {
  const css = readEmailCss();
  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Novo contato — Engendrar</title>
    <style>${css}</style>
  </head>
  <body class="engendrar-email">
    <div class="engendrar-email">
      <h1 class="engendrar-email__title">Novo contato — Engendrar</h1>
      <table class="engendrar-email__table">
        <tr>
          <td class="engendrar-email__cell engendrar-email__cell--label">Empresa / Pessoa</td>
          <td class="engendrar-email__cell">${company}</td>
        </tr>
        <tr>
          <td class="engendrar-email__cell engendrar-email__cell--label">E-mail</td>
          <td class="engendrar-email__cell">${email}</td>
        </tr>
        <tr>
          <td class="engendrar-email__cell engendrar-email__cell--label">Telefone</td>
          <td class="engendrar-email__cell">${phone}</td>
        </tr>
        <tr>
          <td class="engendrar-email__cell engendrar-email__cell--label">Data/Hora</td>
          <td class="engendrar-email__cell">${sentAt}</td>
        </tr>
      </table>
      <h2 class="engendrar-email__section-title">Mensagem</h2>
      <div class="engendrar-email__message">${message}</div>
    </div>
  </body>
</html>`;
}

/**
 * Builds the plain-text email body. The phone is already formatted.
 * @param {object} data Formatted data (phone in display format).
 * @returns {string} Email text.
 */
function buildEmailText({ company, email, phone, message, sentAt }) {
  return [
    "",
    `Empresa / Pessoa: ${company}`,
    `E-mail: ${email}`,
    `Telefone: ${phone}`,
    `Data/Hora: ${sentAt}`,
    "",
    "Mensagem:",
    message,
  ].join("\n");
}

module.exports = {
  buildEmailHtml,
  buildEmailText,
  escapeHtml,
  formatPhoneForDisplay,
};
