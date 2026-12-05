/**
 * @file features/viewer/fallback.js
 * @summary Loading, fallback and disposal helpers for the 3D viewer.
 */

/**
 * Updates the loading text inside a viewer container when present.
 * @param {HTMLElement} container Viewer container.
 * @param {string} text Text to display.
 * @returns {void}
 */
export function updateLoadingText(container, text) {
  const loading = container.querySelector(".project-loading__text");
  if (loading) loading.textContent = text;
  const fallback = container.querySelector(".project-viewer-loading");
  if (fallback) fallback.textContent = text;
}

/**
 * Removes the loading overlays from a viewer container.
 * @param {HTMLElement} container Viewer container.
 * @returns {void}
 */
export function clearLoading(container) {
  container.querySelector(".project-loading")?.remove();
  container.querySelector(".project-viewer-loading")?.remove();
}

/**
 * Shows a static fallback when the 3D viewer is unavailable.
 * @param {HTMLElement} container Viewer container.
 * @returns {void}
 */
export function showFallback(container) {
  clearLoading(container);
  container.innerHTML = "";
  const text = document.createElement("div");
  text.className = "project-no-image";
  text.textContent = "Modelo 3D indisponível";
  container.appendChild(text);
}

/**
 * Returns a no-op viewer used after a failed initialization.
 * @returns {{dispose: Function, pause: Function, resume: Function}}
 */
export function createNoopViewer() {
  return {
    dispose() {},
    pause() {},
    resume() {},
  };
}

/**
 * Recursively disposes geometries, materials and textures.
 * @param {any} object Three.js object.
 * @returns {void}
 */
export function disposeObject(object) {
  object.traverse((child) => {
    if (child.geometry) child.geometry.dispose();
    if (!child.material) return;
    const materials = Array.isArray(child.material)
      ? child.material
      : [child.material];
    materials.forEach((material) => {
      Object.values(material).forEach((value) => {
        if (value && typeof value.dispose === "function") value.dispose();
      });
      material.dispose();
    });
  });
}
