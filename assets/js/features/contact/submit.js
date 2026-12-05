/**
 * @file features/contact/submit.js
 * @summary Sends contact-form data to the serverless endpoint and renders feedback.
 */

/**
 * Sends the payload to `/api/contact` and updates the visible status.
 * @param {Record<string, string>} payload Contact payload.
 * @param {HTMLButtonElement} submit Submit button.
 * @param {HTMLElement} status Status element.
 * @returns {Promise<void>}
 */
export async function sendContact(payload, submit, status) {
  submit.disabled = true;
  status.textContent = "Enviando...";
  status.className = "form-status";

  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));

    if (res.ok) {
      status.textContent =
        data.message || "Mensagem enviada com sucesso! Em breve responderemos.";
      status.classList.add("success");
    } else {
      status.textContent =
        data.message || "Não foi possível enviar. Tente novamente.";
      status.classList.add("error");
    }
  } catch (err) {
    status.textContent =
      "Erro de conexão. Verifique sua internet e tente novamente.";
    status.classList.add("error");
  } finally {
    submit.disabled = false;
  }
}
