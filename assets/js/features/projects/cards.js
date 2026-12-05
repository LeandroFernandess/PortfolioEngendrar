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
 * Builds an interactive project card.
 * @param {Object} project Project data.
 * @param {(project: Object) => void} onOpen Opens the project detail view.
 * @returns {HTMLElement} Card element.
 */
export function buildCard(project, onOpen) {
  const summary = project.summary || truncate(project.description, SHORT_LIMIT);
  const body = el("div", { class: "project-body" }, [
    el("span", { class: "project-index" }, [
      `Projeto ${String(project.id).padStart(2, "0")}`,
    ]),
    el("h3", { class: "project-title" }, [project.title]),
    el("p", { class: "project-desc" }, [summary]),
    el("button", { class: "project-card-cta", type: "button" }, [
      "Ver detalhes →",
    ]),
  ]);

  const card = el(
    "article",
    {
      class: "project-card",
      tabindex: "0",
      role: "button",
      "aria-label": `Abrir detalhes do projeto ${project.title}`,
    },
    [buildCardMedia(project), body],
  );

  card.addEventListener("click", () => onOpen(project));
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onOpen(project);
    }
  });
  return card;
}
