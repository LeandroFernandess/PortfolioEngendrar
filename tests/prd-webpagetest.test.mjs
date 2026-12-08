/**
 * @file prd-webpagetest.test.mjs
 * @summary Locks the WebPageTest PRD fixes: deploy-time CSS flattening (RF-01),
 *          direct GSAP URL (RF-02), small favicon (RF-03), modulepreload of the
 *          static module graph (RF-04) and non-nested card controls (RF-05).
 */

import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import {
  buildCss,
  minifyCss,
  versionStylesheetLink,
} from "../scripts/build-css.mjs";

const rootPath = fileURLToPath(new URL("../", import.meta.url));
const read = (path) => readFile(join(rootPath, path), "utf8");
const indexHtml = await read("index.html");
const vercelConfig = JSON.parse(await read("vercel.json"));

const CSS_MODULES = [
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

test("RF-01: deploy build flattens main.css into one minified stylesheet in cascade order", () => {
  const { css, version } = buildCss(rootPath);
  assert.doesNotMatch(css, /@import/i);
  assert.doesNotMatch(css, /\/\*/);
  assert.match(version, /^[0-9a-f]{10}$/);

  let cursor = -1;
  for (const module of CSS_MODULES) {
    const chunk = minifyCss(readFileSync(join(rootPath, module), "utf8"));
    const at = css.indexOf(chunk);
    assert.ok(
      at > cursor,
      `${module} must be inlined after the previous module`,
    );
    cursor = at;
  }

  const sourceBytes = CSS_MODULES.reduce(
    (sum, module) => sum + statSync(join(rootPath, module)).size,
    0,
  );
  assert.ok(
    css.length < sourceBytes,
    "output should be smaller than the sources",
  );
});

test("RF-01: minifier keeps strings intact and the build is wired to Vercel only", () => {
  assert.equal(
    minifyCss('a , b > c { content: "x ,  y" ; /* note */ color : red ; }'),
    'a,b>c{content: "x ,  y";color : red}',
  );
  assert.equal(
    vercelConfig.buildCommand,
    "node scripts/build-css.mjs --in-place",
  );
  assert.match(
    indexHtml,
    /<link\s+rel="stylesheet"\s+href="assets\/css\/main\.css"\s*\/>/,
  );
  assert.match(
    versionStylesheetLink(indexHtml, "abc123def0"),
    /href="assets\/css\/main\.css\?v=abc123def0"/,
  );

  const env = { ...process.env };
  delete env.VERCEL;
  const guarded = spawnSync(
    process.execPath,
    [join(rootPath, "scripts/build-css.mjs"), "--in-place"],
    { env, encoding: "utf8" },
  );
  assert.equal(guarded.status, 1, "in-place build must refuse to run locally");
  assert.match(guarded.stderr, /VERCEL=1/);

  const out = join(mkdtempSync(join(tmpdir(), "build-css-")), "main.css");
  execFileSync(process.execPath, [
    join(rootPath, "scripts/build-css.mjs"),
    "--out",
    out,
  ]);
  assert.equal(readFileSync(out, "utf8"), buildCss(rootPath).css);
});

test("RF-02: GSAP is imported from its final jsDelivr URL without the esm.run redirect", async () => {
  const gsapUrl = "https://cdn.jsdelivr.net/npm/gsap@3.13.0/+esm";
  for (const file of [
    "assets/js/features/reveal.js",
    "assets/js/features/hero/index.js",
  ]) {
    const source = await read(file);
    assert.ok(
      source.includes(`import("${gsapUrl}")`),
      `${file} must use ${gsapUrl}`,
    );
    assert.doesNotMatch(source, /esm\.run/);
  }
  assert.doesNotMatch(indexHtml, /esm\.run/);
  assert.match(
    indexHtml,
    /<link\s+rel="preconnect"\s+href="https:\/\/cdn\.jsdelivr\.net"\s+crossorigin\s*\/>/,
  );
  assert.doesNotMatch(JSON.stringify(vercelConfig), /esm\.run/);
});

test("RF-03: favicon is a small dedicated PNG and og:image is absolute", () => {
  assert.match(
    indexHtml,
    /<link\s+rel="icon"\s+type="image\/png"\s+sizes="48x48"\s+href="assets\/imgs\/logo\/favicon\.png"\s*\/>/,
  );
  assert.doesNotMatch(indexHtml, /rel="icon"[^>]*engendrar\.png/);
  assert.ok(
    statSync(join(rootPath, "assets/imgs/logo/favicon.png")).size < 5 * 1024,
  );
  assert.match(
    indexHtml,
    /property="og:image"\s+content="https:\/\/portfolio-engendrar\.vercel\.app\/assets\/imgs\/logo\/engendrar\.png"/,
  );
});

/**
 * Collects the static (non-dynamic) relative import graph of an ES module.
 * @param {string} file Absolute module path.
 * @param {Set<string>} seen Modules already collected.
 * @returns {Set<string>} Absolute paths of every statically imported module.
 */
function staticGraph(file, seen = new Set()) {
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(
    /^\s*(?:import|export)\s+(?:[^"';]+?\s+from\s+)?["'](\.[^"']+)["']/gm,
  )) {
    const dependency = resolve(dirname(file), match[1]);
    if (!seen.has(dependency)) {
      seen.add(dependency);
      staticGraph(dependency, seen);
    }
  }
  return seen;
}

test("RF-04: every static module of main.js is modulepreloaded after the import map", () => {
  const expected = [...staticGraph(join(rootPath, "assets/js/main.js"))]
    .map((file) => relative(rootPath, file).split("\\").join("/"))
    .sort();
  const preloaded = [
    ...indexHtml.matchAll(/<link\s+rel="modulepreload"\s+href="([^"]+)"\s*\/>/g),
  ].map((match) => match[1]);

  assert.deepEqual([...preloaded].sort(), expected);
  assert.equal(
    new Set(preloaded).size,
    preloaded.length,
    "no duplicate preloads",
  );
  assert.ok(
    indexHtml.indexOf('rel="modulepreload"') >
      indexHtml.indexOf('type="importmap"'),
    "modulepreload must come after the import map",
  );
});

test("RF-05: project cards expose a single native control instead of nested interactives", async () => {
  const cards = await read("assets/js/features/projects/cards.js");
  const css = await read("assets/css/components/projects.css");

  const article = cards.match(/el\("article",[\s\S]*?\]\);/)?.[0] ?? "";
  assert.ok(article, "card article should be built");
  assert.doesNotMatch(article, /role|tabindex|aria-label/);
  assert.doesNotMatch(cards, /card\.addEventListener/);
  assert.match(cards, /cta\.addEventListener\("click"/);
  assert.match(
    cards,
    /class: "sr-only" \}, \[` do projeto \$\{project\.title\}`\]/,
  );

  assert.match(css, /\.project-card\s*\{[^}]*position:\s*relative/s);
  assert.match(
    css,
    /\.project-card-cta::after\s*\{[^}]*position:\s*absolute;[^}]*inset:\s*0/s,
  );
  assert.match(css, /\.project-card:has\(\.project-card-cta:focus-visible\)/);
  assert.doesNotMatch(css, /\.project-card-cta:hover\s*\{[^}]*transform/s);
  assert.doesNotMatch(css, /\[role="button"\]/);
});
