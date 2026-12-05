/**
 * @file api/contact.js
 * @summary Vercel Serverless Function that validates contact input and sends email through RESEND.
 *          Uses the default Resend sender and keeps the HTTP contract in this handler.
 */

const { json, readJsonBody } = require("./lib/http");
const { validateContactPayload } = require("./lib/contact-validation");
const {
  buildEmailHtml,
  buildEmailText,
  escapeHtml,
  formatPhoneForDisplay,
} = require("./lib/contact-email");

const RESEND_API_URL = "https://api.resend.com/emails";
const RESEND_FROM = "Engendrar <onboarding@resend.dev>";

/**
 * Main handler: validates input and sends the email through RESEND server-side.
 * @param {import('http').IncomingMessage} req HTTP request.
 * @param {import('http').ServerResponse} res HTTP response.
 * @returns {Promise<void>}
 */
module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return json(res, 405, { error: "Método não permitido." });
  }

  try {
    const body = await readJsonBody(req);
    const validation = validateContactPayload(body);

    if (validation.honeypot) return json(res, 200, { ok: true });
    if (validation.error) {
      return json(res, validation.error.status, {
        error: validation.error.message,
      });
    }

    const { company, phone, email, message } = validation.value;
    const apiKey = process.env.RESEND_API_KEY?.trim();
    const to = process.env.EMAIL?.trim();

    if (!apiKey) {
      return json(res, 500, {
        error: "RESEND_API_KEY não configurada no servidor.",
      });
    }
    if (!to) {
      return json(res, 500, {
        error: "EMAIL não configurado no servidor.",
      });
    }

    const sentAt = new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "full",
      timeStyle: "short",
      timeZone: "America/Sao_Paulo",
    }).format(new Date());
    const phoneDisplay = formatPhoneForDisplay(phone);

    const resendResponse = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: RESEND_FROM,
        to,
        reply_to: email,
        subject: `Novo contato — ${company}`,
        text: buildEmailText({
          company,
          email,
          phone: phoneDisplay,
          message,
          sentAt,
        }),
        html: buildEmailHtml({
          company: escapeHtml(company),
          email: escapeHtml(email),
          phone: phoneDisplay,
          message: escapeHtml(message),
          sentAt,
        }),
      }),
    });

    if (!resendResponse.ok) {
      console.error("[contact] RESEND error:", resendResponse.status);
      if (resendResponse.status === 401 || resendResponse.status === 403) {
        return json(res, 500, {
          error: "RESEND_API_KEY inválida ou sem permissão.",
        });
      }
      return json(res, 502, {
        error: "Não foi possível enviar a mensagem agora.",
      });
    }

    return json(res, 200, {
      ok: true,
      message: "Mensagem enviada com sucesso! Em breve responderemos.",
    });
  } catch (error) {
    if (error.code === "BODY_TOO_LARGE") {
      return json(res, 413, { error: "Corpo da requisição muito grande." });
    }
    if (error.code === "INVALID_JSON") {
      return json(res, 400, { error: "JSON inválido." });
    }
    console.error("[contact] erro inesperado ao processar solicitação");
    return json(res, 500, { error: "Erro interno ao enviar mensagem." });
  }
};
