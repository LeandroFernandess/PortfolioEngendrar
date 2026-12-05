/**
 * @file main.js
 * @summary ESM bootstrap that initializes page modules in the required order.
 */

import { initProjects } from "./features/projects/index.js";
import { initForm } from "./features/contact/index.js";
import { initReveal } from "./features/reveal.js";

const LEGACY_SECTION_HASHES = Object.freeze({
  sobre: "about",
  servicos: "services",
  projetos: "projects",
  contato: "contact",
});

resolveLegacySectionHash();
window.addEventListener("hashchange", resolveLegacySectionHash);

updateFooterYear();
initForm();

if (document.readyState === "complete") {
  initVisualModules();
} else {
  window.addEventListener("load", initVisualModules, { once: true });
}

/**
 * Redirects legacy Portuguese section hashes to the English anchors.
 * The URL is replaced without adding a history entry, then the target scrolls.
 * @returns {void}
 */
function resolveLegacySectionHash() {
  let hash = "";
  try {
    hash = decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return;
  }

  const targetId = LEGACY_SECTION_HASHES[hash];
  if (!targetId) return;

  const target = document.getElementById(targetId);
  if (!target) return;

  window.history.replaceState(null, "", `#${targetId}`);

  const scrollToTarget = () => {
    requestAnimationFrame(() => target.scrollIntoView());
  };
  if (document.readyState === "complete") {
    scrollToTarget();
  } else {
    window.addEventListener("load", scrollToTarget, { once: true });
  }
}

/**
 * Initializes modules that depend on the page's visual load: projects
 * (cards/viewers) and reveal animations.
 */
function initVisualModules() {
  initProjects();
  initReveal();
}

/**
 * Writes the current year into the footer.
 * @returns {void}
 */
function updateFooterYear() {
  const el = document.getElementById("footer-year");
  if (el) el.textContent = String(new Date().getFullYear());
}
