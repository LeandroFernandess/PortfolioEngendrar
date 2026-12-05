/**
 * @file whatsapp-redirect.test.mjs
 * @summary Tests the WhatsApp redirect handler and environment validation.
 */

import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { afterEach, test } from "node:test";

const require = createRequire(import.meta.url);
const handler = require("../api/whatsapp.js");
const ORIGINAL_NUMBER = process.env.NUMERO_WHATSAPP;

function createResponse() {
  return {
    statusCode: 200,
    headers: {},
    body: undefined,
    setHeader(key, value) {
      this.headers[key.toLowerCase()] = value;
    },
    end(body) {
      this.body = body;
    },
  };
}

function run(method = "GET", number = "5511999999999") {
  if (number === null) delete process.env.NUMERO_WHATSAPP;
  else process.env.NUMERO_WHATSAPP = number;
  const req = { method };
  const res = createResponse();
  handler(req, res);
  return res;
}

afterEach(() => {
  if (ORIGINAL_NUMBER === undefined) delete process.env.NUMERO_WHATSAPP;
  else process.env.NUMERO_WHATSAPP = ORIGINAL_NUMBER;
});

test("GET redirects to wa.me using NUMERO_WHATSAPP and the approved message", () => {
  const res = run("GET", "+55 (11) 99999-9999");
  assert.equal(res.statusCode, 302);
  assert.equal(res.headers["cache-control"], "no-store");
  assert.equal(
    res.headers.location,
    "https://wa.me/5511999999999?text=Ol%C3%A1%2C%20gostaria%20de%20solicitar%20um%20or%C3%A7amento!",
  );
  assert.equal(res.body, undefined);
});

test("HEAD follows the same redirect without a body", () => {
  const res = run("HEAD");
  assert.equal(res.statusCode, 302);
  assert.equal(res.body, undefined);
});

test("unsupported methods return 405 and Allow", () => {
  const res = run("POST");
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.allow, "GET, HEAD");
  assert.match(String(res.body), /Método não permitido/);
});

test("missing or invalid NUMERO_WHATSAPP returns a generic 500 without leaking the value", () => {
  const missing = run("GET", null);
  assert.equal(missing.statusCode, 500);
  assert.doesNotMatch(String(missing.body), /NUMERO_WHATSAPP=/);

  const invalid = run("GET", "123");
  assert.equal(invalid.statusCode, 500);
  assert.doesNotMatch(String(invalid.body), /123/);
});
