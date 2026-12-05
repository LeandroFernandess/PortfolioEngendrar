/**
 * @file security-headers.test.mjs
 * @summary Tests Vercel security headers and the import-map CSP hash.
 */

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const vercelConfig = JSON.parse(
  await readFile(new URL("../vercel.json", import.meta.url), "utf8"),
);
const indexHtml = await readFile(
  new URL("../index.html", import.meta.url),
  "utf8",
);

function headersFor(source) {
  const entry = vercelConfig.headers.find((item) => item.source === source);
  assert.ok(entry, `missing header entry for ${source}`);
  return Object.fromEntries(
    entry.headers.map(({ key, value }) => [key, value]),
  );
}

test("Vercel config applies baseline security headers to all routes", () => {
  const headers = headersFor("/(.*)");
  assert.equal(headers["X-Content-Type-Options"], "nosniff");
  assert.equal(headers["Referrer-Policy"], "strict-origin-when-cross-origin");
  assert.equal(headers["X-Frame-Options"], "DENY");
  assert.match(
    headers["Permissions-Policy"],
    /camera=\(\).*microphone=\(\).*geolocation=\(\)/,
  );
  assert.match(
    headers["Strict-Transport-Security"],
    /max-age=63072000.*includeSubDomains/,
  );
});

test("CSP report-only allows the current import map and third-party modules", () => {
  const headers = headersFor("/(.*)");
  const csp = headers["Content-Security-Policy-Report-Only"];
  assert.ok(csp, "missing report-only CSP");
  assert.equal(headers["Content-Security-Policy"], undefined);

  for (const directive of [
    "default-src 'self'",
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self' blob: https://www.gstatic.com",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ]) {
    assert.ok(csp.includes(directive), `CSP missing ${directive}`);
  }

  for (const host of [
    "https://unpkg.com",
    "https://esm.run",
    "https://cdn.jsdelivr.net",
    "https://www.gstatic.com",
  ]) {
    assert.ok(csp.includes(host), `CSP missing ${host}`);
  }
  assert.ok(csp.includes("'wasm-unsafe-eval'"));
});

test("CSP hash matches the inline import map and assets keep immutable caching", () => {
  const headers = headersFor("/(.*)");
  const csp = headers["Content-Security-Policy-Report-Only"];
  const importMap = indexHtml.match(
    /<script type="importmap">([\s\S]*?)<\/script>/,
  );
  assert.ok(importMap, "inline import map not found");

  const hash = createHash("sha256")
    .update(importMap[1], "utf8")
    .digest("base64");
  assert.ok(
    csp.includes(`'sha256-${hash}'`),
    "CSP hash does not match the current inline import map",
  );

  const assetHeaders = headersFor("/assets/(.*)");
  assert.equal(
    assetHeaders["Cache-Control"],
    "public, max-age=31536000, immutable",
  );
});
