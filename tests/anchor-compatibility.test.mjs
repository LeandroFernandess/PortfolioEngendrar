/**
 * @file anchor-compatibility.test.mjs
 * @summary Verifies the English anchors and the legacy Portuguese hash aliases.
 */

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
const html = await readFile(new URL("index.html", root), "utf8");
const main = await readFile(new URL("assets/js/main.js", root), "utf8");

const NEW_ANCHORS = ["about", "services", "projects", "contact"];
const LEGACY_HASHES = {
  sobre: "about",
  servicos: "services",
  projetos: "projects",
  contato: "contact",
};

test("the home exposes English section anchors and labels", () => {
  for (const anchor of NEW_ANCHORS) {
    assert.match(html, new RegExp(`id="${anchor}"`));
    assert.match(html, new RegExp(`id="${anchor}-title"`));
  }
  for (const legacy of Object.keys(LEGACY_HASHES)) {
    assert.doesNotMatch(html, new RegExp(`id="${legacy}"`));
    assert.doesNotMatch(html, new RegExp(`href="#${legacy}"`));
  }
});

test("navigation and the header CTA use the English anchors", () => {
  for (const anchor of NEW_ANCHORS) {
    assert.match(html, new RegExp(`href="#${anchor}"`));
  }
  assert.doesNotMatch(html, /href="#(?:sobre|servicos|projetos|contato)"/);
});

test("main.js maps every legacy hash and handles hash changes", () => {
  for (const [legacy, target] of Object.entries(LEGACY_HASHES)) {
    assert.match(main, new RegExp(`${legacy}:\\s*"${target}"`));
  }
  assert.match(main, /resolveLegacySectionHash\(\)/);
  assert.match(
    main,
    /addEventListener\("hashchange", resolveLegacySectionHash\)/,
  );
  assert.match(main, /history\.replaceState\([^)]*#\$\{targetId\}/s);
});
