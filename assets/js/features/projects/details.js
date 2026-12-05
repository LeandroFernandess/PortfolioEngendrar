/**
 * @file features/projects/details.js
 * @summary Builds the structured details section of the project modal.
 */

import { el } from "../../shared/dom.js";

/**
 * Builds the technical/detail section for a project.
 * @param {Object} project Project data.
 * @returns {HTMLElement} Details wrapper.
 */
export function buildProjectDetails(project) {
  const wrap = el("div", { class: "project-modal-details" });

  if (project.technical || project.solves) {
    if (project.technical) {
      wrap.append(
        el("section", { class: "project-detail-section" }, [
          el("h3", { class: "project-detail-title" }, ["Dado técnico"]),
          el("p", { class: "project-modal-desc" }, [project.technical]),
        ]),
      );
    }

    if (project.solves) {
      wrap.append(
        el("section", { class: "project-detail-section" }, [
          el("h3", { class: "project-detail-title" }, ["O que resolve"]),
          el("p", { class: "project-modal-desc" }, [project.solves]),
        ]),
      );
    }
    return wrap;
  }

  wrap.append(el("p", { class: "project-modal-desc" }, [project.description]));
  return wrap;
}
