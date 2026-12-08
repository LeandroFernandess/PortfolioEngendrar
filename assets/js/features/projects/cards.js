/**
 * @file features/projects/cards.js
 * @summary Builds project cards and their media previews.
 */

import { el } from "../../shared/dom.js";

const SHORT_LIMIT = 120;

/**
 * Truncates text for the compact card summary.
 * @param {string} text Source text.
 * @param {number} limit Maximum length.
 * @returns {string} Truncated text.
 */
export function truncate(text, limit) {
  if (text.length <= limit) return text;
  return text.slice(0, limit).trim() + "…";
}

/**
 * Creates the loading overlay used by cards and the modal.
 * @param {string} text Loading label.
 * @returns {HTMLElement} Loading element.
 */
export function createLoading(text) {
  return el("div", { class: "project-loading", role: "status" }, [
    el("div", { class: "project-loading__spinner", "aria-hidden": "true" }),
    el("div", { class: "project-loading__text" }, [text]),
  ]);
}

/**
 * Builds the media area of a project card.
 * @param {Object} project Project data.
 * @returns {HTMLElement} Media element.
 */
function buildCardMedia(project) {
  if (project.model) {
    const media = el("div", {
      class: "project-media project-media-card-3d",
      "data-card-model": project.model,
      "aria-hidden": "true",
    });
    media.append(createLoading("Carregando modelo 3D..."));
    media.append(el("span", { class: "project-3d-badge" }, ["3D"]));
    return media;
  }

  if (project.images && project.images.length > 0) {
    return el("div", { class: "project-media" }, [
      el("img", {
        src: project.images[0],
        alt: `Imagem de ${project.title} 1`,
        loading: "lazy",
        decoding: "async",
      }),
    ]);
  }

  return el("div", { class: "project-media" }, [
    el("div", { class: "project-no-image" }, ["Sem imagem"]),
  ]);
}

/**
 * Builds a project card.
 * The `<article>` is not interactive: its only control is the native
 * "Ver detalhes" button, whose `::after` stretches over the whole card so any
 * click on the card still opens the project (no nested interactive elements).
 * @param {Object} project Project data.
 * @param {(project: Object) => void} onOpen Opens the project detail view.
 * @returns {HTMLElement} Card element.
 */
export function buildCard(project, onOpen) {
  const summary = project.summary || truncate(project.description, SHORT_LIMIT);
  const cta = el("button", { class: "project-card-cta", type: "button" }, [
    "Ver detalhes",
    el("span", { class: "sr-only" }, [` do projeto ${project.title}`]),
    el("span", { "aria-hidden": "true" }, [" →"]),
  ]);
  cta.addEventListener("click", () => onOpen(project));

  const body = el("div", { class: "project-body" }, [
    el("span", { class: "project-index" }, [
      `Projeto ${String(project.id).padStart(2, "0")}`,
    ]),
    el("h3", { class: "project-title" }, [project.title]),
    el("p", { class: "project-desc" }, [summary]),
    cta,
  ]);

  return el("article", { class: "project-card" }, [
    buildCardMedia(project),
    body,
  ]);
}
