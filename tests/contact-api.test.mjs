/**
 * @file contact-api.test.mjs
 * @summary Tests the contact serverless handler and its validation paths.
 */

import assert from "node:assert/strict";
import { Readable } from "node:stream";
import { test } from "node:test";
import { createRequire } from "node:module";
import { createServer, request } from "node:http";

const require = createRequire(import.meta.url);
const handler = require("../api/contact.js");
process.env.RESEND_API_KEY = "synthetic-test-key";
process.env.EMAIL = "recipient@example.invalid";
let providerCalls = [];
globalThis.fetch = async (url, options) => {
  providerCalls.push({ url, options });
  return { ok: true };
};

async function invoke(req) {
  const response = {
    statusCode: 200,
    headers: {},
    setHeader(name, value) {
      this.headers[name] = value;
    },
    end(body) {
      this.body = body;
    },
  };
  await handler(req, response);
  return response;
}

test("rejects oversized streamed contact bodies without calling the provider", async () => {
  providerCalls = [];
  const request = Readable.from([
    Buffer.from('{"website":"'),
    Buffer.alloc(70000, 97),
    Buffer.from('"}'),
  ]);
  request.method = "POST";
  const result = await invoke(request);
  assert.equal(result.statusCode, 413);
  assert.equal(providerCalls.length, 0);
});

test("stream limit counts UTF-8 bytes at the exact boundary across chunks", async () => {
  providerCalls = [];
  const prefix = Buffer.from('{"website":"');
  const suffix = Buffer.from('"}');
  const payload = Buffer.alloc(16 * 1024 - prefix.length - suffix.length, 97);
  for (const [chunks, expected] of [
    [[prefix, payload, suffix], 200],
    [[prefix, payload, Buffer.from("é"), suffix], 413],
  ]) {
    const req = Readable.from(chunks);
    req.method = "POST";
    assert.equal((await invoke(req)).statusCode, expected);
  }
  assert.equal(providerCalls.length, 0);
});

test("chunked HTTP body exceeding limit returns 413 without contacting provider", async () => {
  providerCalls = [];
  const server = createServer((req, res) => handler(req, res));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const result = await new Promise((resolve, reject) => {
      const req = request(
        {
          host: "127.0.0.1",
          port: server.address().port,
          method: "POST",
          path: "/api/contact",
        },
        (res) => {
          res.resume();
          res.on("end", () => resolve(res.statusCode));
        },
      );
      req.on("error", reject);
      req.write('{"website":"');
      req.write("a".repeat(8192));
      req.write("a".repeat(8192));
      req.end('"}');
    });
    assert.equal(result, 413);
    assert.equal(providerCalls.length, 0);
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});

test("rejects oversized pre-parsed contact bodies", async () => {
  const result = await invoke({
    method: "POST",
    body: { website: "a".repeat(70000) },
  });
  assert.equal(result.statusCode, 413);
});

test("rejects malformed JSON as bad input", async () => {
  const request = Readable.from([Buffer.from('{"company":')]);
  request.method = "POST";
  const result = await invoke(request);
  assert.equal(result.statusCode, 400);
});

test("rejects malformed JSON from a lazily parsed body getter", async () => {
  providerCalls = [];
  const req = {
    method: "POST",
    headers: { "content-type": "application/json" },
  };
  Object.defineProperty(req, "body", {
    get() {
      throw new SyntaxError("synthetic invalid JSON");
    },
  });
  const result = await invoke(req);
  assert.equal(result.statusCode, 400);
  assert.equal(providerCalls.length, 0);
});

test("preserves size and unexpected getter errors without logging details", async () => {
  const savedError = console.error;
  const logged = [];
  console.error = (...args) => logged.push(args.join(" "));
  providerCalls = [];
  try {
    for (const [code, expected] of [
      ["BODY_TOO_LARGE", 413],
      ["ECONNRESET", 500],
    ]) {
      const req = { method: "POST" };
      Object.defineProperty(req, "body", {
        get() {
          throw Object.assign(new Error("SYNTHETIC_PRIVATE_GETTER_ERROR"), {
            code,
          });
        },
      });
      assert.equal((await invoke(req)).statusCode, expected);
    }
    assert.equal(providerCalls.length, 0);
    assert.ok(
      logged.every((line) => !line.includes("SYNTHETIC_PRIVATE_GETTER_ERROR")),
    );
  } finally {
    console.error = savedError;
  }
});

test("reads a successful body getter only once", async () => {
  let reads = 0;
  const req = { method: "POST" };
  Object.defineProperty(req, "body", {
    get() {
      reads += 1;
      return { website: "bot" };
    },
  });
  assert.equal((await invoke(req)).statusCode, 200);
  assert.equal(reads, 1);
});

test("does not log provider response body on send failure", async () => {
  const savedFetch = globalThis.fetch;
  const savedError = console.error;
  const logged = [];
  globalThis.fetch = async () => ({
    ok: false,
    status: 502,
    text: async () => "SYNTHETIC_PRIVATE_PROVIDER_RESPONSE",
  });
  console.error = (...args) => logged.push(args.join(" "));
  try {
    const result = await invoke({
      method: "POST",
      body: {
        company: "Test Company",
        phone: "31912341234",
        email: "visitor@valid.invalid",
        message: "Hello there",
      },
    });
    assert.equal(result.statusCode, 502);
    assert.ok(logged.some((line) => line.includes("502")));
    assert.ok(
      logged.every(
        (line) => !line.includes("SYNTHETIC_PRIVATE_PROVIDER_RESPONSE"),
      ),
    );
  } finally {
    globalThis.fetch = savedFetch;
    console.error = savedError;
  }
});

test("does not log provider exception contents on network failure", async () => {
  const savedFetch = globalThis.fetch;
  const savedError = console.error;
  const logged = [];
  globalThis.fetch = async () => {
    throw new Error("SYNTHETIC_PRIVATE_EXCEPTION");
  };
  console.error = (...args) => logged.push(args.join(" "));
  try {
    const result = await invoke({
      method: "POST",
      body: {
        company: "Test Company",
        phone: "31912341234",
        email: "visitor@valid.invalid",
        message: "Hello there",
      },
    });
    assert.equal(result.statusCode, 500);
    assert.ok(logged.length > 0);
    assert.ok(
      logged.every((line) => !line.includes("SYNTHETIC_PRIVATE_EXCEPTION")),
    );
  } finally {
    globalThis.fetch = savedFetch;
    console.error = savedError;
  }
});

test("returns 413 over HTTP for a streamed oversized request", async () => {
  const server = createServer((req, res) => handler(req, res));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const result = await new Promise((resolve, reject) => {
      const req = request(
        {
          host: "127.0.0.1",
          port: server.address().port,
          method: "POST",
          path: "/api/contact",
        },
        (res) => {
          res.resume();
          res.on("end", () => resolve(res.statusCode));
        },
      );
      req.on("error", reject);
      req.end(JSON.stringify({ website: "a".repeat(70000) }));
    });
    assert.equal(result, 413);
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});

test("valid synthetic contact is escaped before the mocked provider receives it", async () => {
  providerCalls = [];
  const result = await invoke({
    method: "POST",
    body: {
      company: "<script>alert(1)</script>",
      phone: "31912341234",
      email: "visitor@valid.invalid",
      message: "Hello <b>test</b>",
    },
  });
  assert.equal(result.statusCode, 200);
  assert.equal(providerCalls.length, 1);
  const payload = JSON.parse(providerCalls[0].options.body);
  assert.ok(payload.html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"));
  assert.ok(!payload.html.includes("<script>alert(1)</script>"));
  assert.ok(payload.html.includes("Hello &lt;b&gt;test&lt;/b&gt;"));
});

test("honeypot and invalid contact do not reach the mocked provider", async () => {
  providerCalls = [];
  assert.equal(
    (await invoke({ method: "POST", body: { website: "bot" } })).statusCode,
    200,
  );
  assert.equal(
    (await invoke({ method: "POST", body: { company: "x" } })).statusCode,
    400,
  );
  assert.equal(providerCalls.length, 0);
});

test("rejects a pre-parsed body with an oversized Content-Length", async () => {
  providerCalls = [];
  const result = await invoke({
    method: "POST",
    headers: { "content-length": "20020" },
    body: { website: "bot" },
  });
  assert.equal(result.statusCode, 413);
  assert.equal(providerCalls.length, 0);
});

test("rejects JSON primitives, null, and arrays as invalid input", async () => {
  providerCalls = [];
  for (const body of ["null", "[]", '"text"', "12", "true"]) {
    const req = Readable.from([Buffer.from(body)]);
    req.method = "POST";
    assert.equal((await invoke(req)).statusCode, 400, body);
  }
  assert.equal(providerCalls.length, 0);
});

test("rejects pre-parsed JSON primitives without reading an exhausted stream", async () => {
  for (const body of [null, "text", 12, true, false]) {
    const result = await invoke({ method: "POST", body });
    assert.equal(result.statusCode, 400, String(body));
  }
});

test("rejects line breaks and controls in the subject name", async () => {
  providerCalls = [];
  for (const company of ["Acme\r\nBcc: fake@valid.invalid", "Acme\u0000Corp"]) {
    const result = await invoke({
      method: "POST",
      body: {
        company,
        phone: "31912341234",
        email: "visitor@valid.invalid",
        message: "Hello there",
      },
    });
    assert.equal(result.statusCode, 400);
  }
  assert.equal(providerCalls.length, 0);
});

test("trims edge whitespace before the subject is sent", async () => {
  providerCalls = [];
  const result = await invoke({
    method: "POST",
    body: {
      company: "\nAcme\t",
      phone: "31912341234",
      email: "visitor@valid.invalid",
      message: "Hello there",
    },
  });
  assert.equal(result.statusCode, 200);
  const payload = JSON.parse(providerCalls[0].options.body);
  assert.ok(payload.subject.includes("Acme"));
  assert.doesNotMatch(payload.subject, /[\r\n\t]/);
});

test("validates text length before HTML escaping expands characters", async () => {
  providerCalls = [];
  const message = "&".repeat(500);
  const result = await invoke({
    method: "POST",
    body: {
      company: "&".repeat(120),
      phone: "31912341234",
      email: "visitor@valid.invalid",
      message,
    },
  });
  assert.equal(result.statusCode, 200);
  assert.equal(providerCalls.length, 1);
  const payload = JSON.parse(providerCalls[0].options.body);
  assert.ok(payload.html.includes("&amp;".repeat(500)));
  assert.ok(payload.text.includes(message));
});
