/**
 * @file jsdoc-documentation.test.mjs
 * @summary Enforces file headers and public-export JSDoc across source JS/CSS.
 */

import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
const JS_EXTENSIONS = new Set([".js", ".mjs"]);
const JS_ROOTS = ["assets/js", "api", "scripts", "tests"];
const CSS_ROOT = "assets/css";
const HEADER_PATTERN = /^\s*\/\*\*[\s\S]*?\*\//;

async function collectFiles(relativeDir, extensions) {
  const files = [];
  const entries = await readdir(new URL(relativeDir, root), {
    withFileTypes: true,
  });

  for (const entry of entries) {
    const relativePath = `${relativeDir}/${entry.name}`;
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(relativePath, extensions)));
      continue;
    }
    if (
      entry.isFile() &&
      extensions.has(entry.name.slice(entry.name.lastIndexOf(".")))
    ) {
      files.push(relativePath);
    }
  }

  return files;
}

function headerOf(source) {
  const withoutShebang = source.replace(/^#![^\n]*\n/, "");
  return withoutShebang.match(HEADER_PATTERN)?.[0] ?? "";
}

test("every source JS and CSS file has an explanatory header", async () => {
  const jsFiles = (
    await Promise.all(JS_ROOTS.map((dir) => collectFiles(dir, JS_EXTENSIONS)))
  ).flat();
  const cssFiles = await collectFiles(CSS_ROOT, new Set([".css"]));
  const failures = [];

  for (const file of [...jsFiles, ...cssFiles]) {
    const source = await readFile(new URL(file, root), "utf8");
    const header = headerOf(source);
    if (
      !header ||
      !/@file\s+\S+/.test(header) ||
      !/@summary\s+\S+/.test(header)
    ) {
      failures.push(file);
    }
  }

  assert.deepEqual(
    failures,
    [],
    `missing @file/@summary header: ${failures.join(", ")}`,
  );
});

test("public JS exports have a JSDoc block immediately before them", async () => {
  const jsFiles = (
    await Promise.all(JS_ROOTS.map((dir) => collectFiles(dir, JS_EXTENSIONS)))
  ).flat();
  const failures = [];

  for (const file of jsFiles) {
    const source = await readFile(new URL(file, root), "utf8");
    const patterns = [
      /export\s+(?:async\s+)?function\s+\w+/g,
      /export\s+(?:const|let|var)\s+\w+/g,
      /module\.exports\s*=\s*(?:async\s+)?function\s*\w*/g,
    ];

    for (const pattern of patterns) {
      for (const match of source.matchAll(pattern)) {
        const before = source.slice(
          Math.max(0, match.index - 600),
          match.index,
        );
        if (!/\/\*\*[\s\S]*?\*\/\s*$/.test(before)) {
          failures.push(`${file}: ${match[0].trim()}`);
        }
      }
    }
  }

  assert.deepEqual(
    failures,
    [],
    `public export without JSDoc: ${failures.join(", ")}`,
  );
});
