/**
 * @file dev-workflow.test.mjs
 * @summary Tests the documented local Vercel dev workflow and README contract.
 */

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
const packageJson = JSON.parse(
  await readFile(new URL("package.json", root), "utf8"),
);
const readmePt = await readFile(new URL("README.md", root), "utf8");
const readmeEn = await readFile(new URL("README.en-US.md", root), "utf8");

test("dev workflow starts vercel dev directly on the documented port", () => {
  assert.equal(packageJson.scripts.dev, undefined);
  assert.match(readmePt, /vercel dev --listen 127\.0\.0\.1:4317 --yes/);
  assert.match(readmePt, /127\.0\.0\.1:4317/);
  assert.match(readmePt, /vercel login/);
  assert.match(readmeEn, /vercel dev --listen 127\.0\.0\.1:4317 --yes/);
  assert.match(readmeEn, /127\.0\.0\.1:4317/);
  assert.match(readmeEn, /vercel login/);
});

test("README explains the Vercel recursive-script limitation and static fallback", () => {
  assert.match(readmePt, /npm run dev.*recursiva|recursiva.*npm run dev/i);
  assert.match(readmeEn, /npm run dev.*recursive|recursive.*npm run dev/i);
  assert.match(readmePt, /python3 -m http\.server 4317/);
  assert.match(readmePt, /botão de WhatsApp retorna 404/);
  assert.match(readmeEn, /python3 -m http\.server 4317/);
  assert.match(readmeEn, /WhatsApp button returns 404/);
});
