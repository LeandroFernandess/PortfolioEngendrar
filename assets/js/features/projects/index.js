/**
 * @file features/projects/index.js
 * @summary Loads project data and wires cards, lazy previews and the detail modal.
 */

import { el, qs } from "../../shared/dom.js";
import { buildCard } from "./cards.js";
import { ProjectModal } from "./modal.js";
import { ProjectPreviewLoader } from "./preview-loader.js";

/**
 * Creates a 3D viewer through the lazy viewer module.
 * @param {HTMLElement} container Viewer container.
 * @param {string} modelUrl GLB URL.
 * @param {object} options Viewer options.
 * @returns {Promise<any>} Viewer lifecycle handle.
 */
async function createViewer(container, modelUrl, options) {
  const { initViewer3D } = await import("../viewer/index.js");
  return initViewer3D(container, modelUrl, options);
}

/**
 * Initializes the projects section.
 * @returns {Promise<void>}
 */
export async function initProjects() {
  const grid = qs("#projects-grid");
  if (!grid) return;

  const previews = new ProjectPreviewLoader(createViewer);
  const modal = new ProjectModal({
    createViewer,
    onOpen: () => previews.pauseAll(),
    onClose: () => previews.resumeAll(),
  });

  try {
    const response = await fetch("assets/data/projects.json");
    if (!response.ok) throw new Error("projects.json not found");
    const projects = await response.json();
    grid.append(
      ...projects.map((project) =>
        buildCard(project, (item) => modal.open(item)),
      ),
    );
    previews.observe(grid);
  } catch (err) {
    console.error("[projects] Failed to load projects:", err);
    grid.append(
      el("p", { class: "project-error" }, [
        "Não foi possível carregar os projetos.",
      ]),
    );
  }
}
