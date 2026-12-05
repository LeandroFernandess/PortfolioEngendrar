/**
 * @file css-manifest.test.mjs
 * @summary Verifies the modular CSS entry point, its import order and essential selectors.
 */

import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
const ENTRYPOINT = "assets/css/main.css";
const SOURCE_STYLESHEETS = [
  "assets/css/base.css",
  "assets/css/theme.css",
  "assets/css/hero.css",
  "assets/css/layout/header.css",
  "assets/css/layout/sections.css",
  "assets/css/layout/footer.css",
  "assets/css/components/actions.css",
  "assets/css/components/services.css",
  "assets/css/components/projects.css",
  "assets/css/components/modal.css",
  "assets/css/components/forms.css",
];
const ESSENTIAL_SELECTORS = [
  ".site-header",
  ".brand",
  ".site-nav",
  ".container",
  ".section-heading",
  ".about",
  ".services-grid",
  ".site-footer",
  ".footer-copy",
  ".header-cta",
  ".btn-primary",
  ".whatsapp-float",
  ".service-card",
  ".project-card",
  ".project-loading",
  ".project-modal-overlay",
  ".project-modal-tab",
  ".contact-form",
  ".field-error",
  ".form-status",
];

const html = await readFile(new URL("index.html", root), "utf8");
const linkedStylesheets = Array.from(
  html.matchAll(/<link\s+rel="stylesheet"\s+href="([^"]+)"/g),
  (match) => match[1],
);
const mainCss = await readFile(new URL(ENTRYPOINT, root), "utf8");
const importedStylesheets = Array.from(
  mainCss.matchAll(/@import\s+url\(["']\.\/(.+?)["']\);/g),
  (match) => `assets/css/${match[1]}`,
);
const sourceCss = (
  await Promise.all(
    SOURCE_STYLESHEETS.map((path) => readFile(new URL(path, root), "utf8")),
  )
).join("\n");

test("the home links the modular entry point", () => {
  assert.deepEqual(linkedStylesheets, [ENTRYPOINT]);
});

test("the entry point imports every source module in cascade order", () => {
  assert.deepEqual(importedStylesheets, SOURCE_STYLESHEETS);
});

test("every imported stylesheet exists and email stays out of the home", async () => {
  const failures = [];
  for (const path of importedStylesheets) {
    try {
      await access(new URL(path, root));
    } catch {
      failures.push(path);
    }
  }
  assert.deepEqual(failures, [], `missing stylesheets: ${failures.join(", ")}`);
  assert.equal(linkedStylesheets.includes("assets/css/email.css"), false);
  assert.equal(importedStylesheets.includes("assets/css/email.css"), false);
});

test("the previous monolithic and generated entry points are removed", async () => {
  for (const path of [
    "assets/css/layout.css",
    "assets/css/components.css",
    "assets/css/site.css",
  ]) {
    await assert.rejects(
      access(new URL(path, root)),
      `stale stylesheet still exists: ${path}`,
    );
  }
});

test("essential selectors survived the CSS split", () => {
  const missing = ESSENTIAL_SELECTORS.filter(
    (selector) => !sourceCss.includes(`${selector} {`),
  );
  assert.deepEqual(missing, [], `missing selectors: ${missing.join(", ")}`);
  assert.match(sourceCss, /@keyframes project-loading-spin\s*\{/);
});
