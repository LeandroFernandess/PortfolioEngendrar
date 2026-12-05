/**
 * @file module-graph.test.mjs
 * @summary Validates relative imports, cycles and feature module size limits.
 */

import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const root = new URL("../assets/js/", import.meta.url);
const rootPath = fileURLToPath(root);
const MAX_LINES = 300;

async function collectModules(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const fullPath = resolve(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectModules(fullPath)));
    } else if (entry.isFile() && entry.name.endsWith(".js")) {
      files.push(fullPath);
    }
  }
  return files;
}

function relativeImports(source) {
  return Array.from(
    source.matchAll(
      /(?:import\s+(?:[^"']+\s+from\s+)?|import\()\s*["']([^"']+)["']/g,
    ),
    (match) => match[1],
  ).filter((specifier) => specifier.startsWith("."));
}

function resolveImport(fromFile, specifier) {
  return resolve(dirname(fromFile), specifier);
}

function findCycles(graph) {
  const visiting = new Set();
  const visited = new Set();
  const cycles = [];

  function visit(node, path) {
    if (visiting.has(node)) {
      cycles.push([...path, node]);
      return;
    }
    if (visited.has(node)) return;
    visiting.add(node);
    for (const next of graph.get(node) || []) {
      visit(next, [...path, node]);
    }
    visiting.delete(node);
    visited.add(node);
  }

  for (const node of graph.keys()) visit(node, []);
  return cycles;
}

const modules = await collectModules(rootPath);
const graph = new Map();
const missing = [];

for (const file of modules) {
  const source = await readFile(file, "utf8");
  const edges = [];
  for (const specifier of relativeImports(source)) {
    const target = resolveImport(file, specifier);
    edges.push(target);
    try {
      await readFile(target, "utf8");
    } catch {
      missing.push(`${file}: ${specifier}`);
    }
  }
  graph.set(file, edges);
}

test("all relative JavaScript imports resolve", () => {
  assert.deepEqual(missing, [], `unresolved imports: ${missing.join(", ")}`);
});

test("the JavaScript module graph has no cycles", () => {
  const cycles = findCycles(graph);
  assert.deepEqual(cycles, [], `cycles: ${JSON.stringify(cycles)}`);
});

test("shared modules do not import feature modules", async () => {
  const failures = [];
  for (const file of modules) {
    if (!file.includes(`${rootPath}shared/`)) continue;
    const source = await readFile(file, "utf8");
    for (const specifier of relativeImports(source)) {
      const target = resolveImport(file, specifier);
      if (target.includes(`${rootPath}features/`)) {
        failures.push(`${file}: ${specifier}`);
      }
    }
  }
  assert.deepEqual(
    failures,
    [],
    `shared imports feature: ${failures.join(", ")}`,
  );
});

test("feature modules stay within the 300-line limit", async () => {
  const failures = [];
  for (const file of modules) {
    if (!file.includes(`${rootPath}features/`)) continue;
    const source = await readFile(file, "utf8");
    const lines = source.split("\n").length;
    if (lines > MAX_LINES) failures.push(`${file}: ${lines}`);
  }
  assert.deepEqual(
    failures,
    [],
    `modules over ${MAX_LINES} lines: ${failures.join(", ")}`,
  );
});
