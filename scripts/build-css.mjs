#!/usr/bin/env node
/**
 * @file build-css.mjs
 * @summary Deploy-only CSS step: flattens the `@import` chain of
 *          `assets/css/main.css` into a single minified stylesheet and
 *          versions its link in `index.html`.
 *
 * The repository keeps the modular sources and the `@import` entry point
 * (ADR-018); only the deployed copy is flattened (ADR-020). Overwriting files
 * in place is allowed on Vercel builds (`VERCEL=1`) or with `--force`, so a
 * local run cannot silently replace the source entry point.
 *
 * Usage:
 *   node scripts/build-css.mjs --in-place [--force] [--root <dir>]
 *   node scripts/build-css.mjs --out <file> [--root <dir>]
 */

import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** Source entry point, relative to the project root. */
export const ENTRYPOINT = "assets/css/main.css";
/** Document whose stylesheet link is versioned, relative to the project root. */
export const HTML_FILE = "index.html";

const IMPORT_RE = /@import\s+(?:url\(\s*)?(["'])([^"']+)\1\s*\)?\s*([^;]*);/g;
const URL_RE = /url\(\s*(["']?)([^"')]+)\1\s*\)/g;

/**
 * Rewrites relative `url()` references so they stay valid from the entry directory.
 * @param {string} css Stylesheet source.
 * @param {string} fromDir Directory of the stylesheet being inlined.
 * @param {string} entryDir Directory of the entry stylesheet.
 * @returns {string} Stylesheet with rebased URLs.
 */
function rebaseUrls(css, fromDir, entryDir) {
  if (fromDir === entryDir) return css;
  return css.replace(URL_RE, (match, quote, target) => {
    if (/^(?:[a-z]+:|\/|#)/i.test(target)) return match;
    const rebased = relative(entryDir, resolve(fromDir, target))
      .split("\\")
      .join("/");
    return `url(${quote}${rebased}${quote})`;
  });
}

/**
 * Recursively inlines plain `@import` rules in cascade order.
 * @param {string} file Absolute stylesheet path.
 * @param {string} entryDir Directory of the entry stylesheet.
 * @param {Set<string>} seen Files already on the current import stack.
 * @returns {string} Flattened, unminified CSS.
 */
function inlineImports(file, entryDir, seen = new Set()) {
  if (seen.has(file)) throw new Error(`Circular @import: ${file}`);
  const stack = new Set(seen).add(file);
  const fromDir = dirname(file);
  const source = readFileSync(file, "utf8");

  const flattened = source.replace(
    IMPORT_RE,
    (_match, _quote, target, condition) => {
      if (condition.trim()) {
        throw new Error(
          `Conditional @import is not supported: ${target} ${condition}`,
        );
      }
      if (/^(?:[a-z]+:|\/\/)/i.test(target)) {
        throw new Error(`Remote @import is not supported: ${target}`);
      }
      return inlineImports(resolve(fromDir, target), entryDir, stack);
    },
  );
  return rebaseUrls(flattened, fromDir, entryDir);
}

/**
 * Conservative, string-aware CSS minifier: drops comments, collapses
 * whitespace and trims it around `{ } ; , >`, and removes the last `;` of a block.
 * Quoted strings are preserved byte for byte.
 * @param {string} css Stylesheet source.
 * @returns {string} Minified stylesheet.
 */
export function minifyCss(css) {
  const parts = [];
  let code = "";
  let i = 0;
  while (i < css.length) {
    const ch = css[i];
    if (ch === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      i = end === -1 ? css.length : end + 2;
      code += " ";
      continue;
    }
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < css.length && css[j] !== ch) j += css[j] === "\\" ? 2 : 1;
      parts.push({ code }, { str: css.slice(i, j + 1) });
      code = "";
      i = j + 1;
      continue;
    }
    code += ch;
    i += 1;
  }
  parts.push({ code });

  return parts
    .map((part) =>
      part.str !== undefined
        ? part.str
        : part.code.replace(/\s+/g, " ").replace(/\s*([{};,>])\s*/g, "$1"),
    )
    .join("")
    .replace(/;}/g, "}")
    .trim();
}

/**
 * Builds the flattened, minified stylesheet for a project root.
 * @param {string} root Project root directory.
 * @returns {{css: string, version: string}} Minified CSS and its content hash.
 */
export function buildCss(root) {
  const entry = resolve(root, ENTRYPOINT);
  const css = minifyCss(inlineImports(entry, dirname(entry)));
  if (/@import/i.test(css)) throw new Error("Unresolved @import in output");
  const version = createHash("sha256").update(css).digest("hex").slice(0, 10);
  return { css, version };
}

/**
 * Points the stylesheet link in the HTML at the versioned URL.
 * @param {string} html Document source.
 * @param {string} version Content hash.
 * @returns {string} Updated document.
 */
export function versionStylesheetLink(html, version) {
  const link = `href="${ENTRYPOINT}"`;
  const count = html.split(link).length - 1;
  if (count !== 1)
    throw new Error(
      `Expected exactly one ${link} in ${HTML_FILE}, found ${count}`,
    );
  return html.replace(link, `href="${ENTRYPOINT}?v=${version}"`);
}

function main(argv) {
  const arg = (name) => {
    const index = argv.indexOf(name);
    return index === -1 ? undefined : argv[index + 1];
  };
  const root = resolve(
    arg("--root") ?? fileURLToPath(new URL("..", import.meta.url)),
  );
  const out = arg("--out");
  const inPlace = argv.includes("--in-place");

  if (!out && !inPlace) {
    throw new Error("Pass --out <file> or --in-place (see the file header).");
  }
  if (inPlace && process.env.VERCEL !== "1" && !argv.includes("--force")) {
    throw new Error(
      "--in-place overwrites the source entry point; it only runs on Vercel builds (VERCEL=1) or with --force.",
    );
  }

  const { css, version } = buildCss(root);
  if (out) {
    writeFileSync(isAbsolute(out) ? out : resolve(process.cwd(), out), css);
  } else {
    writeFileSync(resolve(root, ENTRYPOINT), css);
    const htmlPath = resolve(root, HTML_FILE);
    writeFileSync(
      htmlPath,
      versionStylesheetLink(readFileSync(htmlPath, "utf8"), version),
    );
  }
  console.log(
    `build-css: ${css.length} B, v=${version}${out ? ` -> ${out}` : " (in place)"}`,
  );
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(`build-css: ${error.message}`);
    process.exit(1);
  }
}
