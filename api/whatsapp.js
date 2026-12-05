/**
 * @file api/whatsapp.js
 * @summary Redirects WhatsApp contact using the server-side NUMERO_WHATSAPP.
 *          The number is not embedded in the HTML; the endpoint validates the
 *          digits and returns a 302 to wa.me with the pre-filled message.
 */

const MESSAGE = "Olá, gostaria de solicitar um orçamento!";
const MIN_DIGITS = 10;
const MAX_DIGITS = 15;
const WHATSAPP_HOST = "https://wa.me";

/**
 * Sends a short JSON response without exposing environment variables.
 * @param {import('http').ServerResponse} res HTTP response.
 * @param {number} statusCode HTTP status code.
 * @param {object} body Response body.
 * @returns {void}
 */
function json(res, statusCode, body) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

/**
 * Handler for the /api/whatsapp route.
 * @param {import('http').IncomingMessage} req HTTP request.
 * @param {import('http').ServerResponse} res HTTP response.
 * @returns {void}
 */
module.exports = function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return json(res, 405, { error: "Método não permitido." });
  }

  const digits = String(process.env.NUMERO_WHATSAPP || "")
    .replace(/\D+/g, "")
    .trim();

  if (digits.length < MIN_DIGITS || digits.length > MAX_DIGITS) {
    return json(res, 500, {
      error: "NUMERO_WHATSAPP não configurado ou inválido.",
    });
  }

  const location = `${WHATSAPP_HOST}/${digits}?text=${encodeURIComponent(MESSAGE)}`;
  res.statusCode = 302;
  res.setHeader("Location", location);
  res.setHeader("Cache-Control", "no-store");
  res.end();
};
