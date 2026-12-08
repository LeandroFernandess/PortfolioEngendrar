/**
 * @file site-smoke.test.mjs
 * @summary Static and HTTP smoke checks for the site and contact form.
 */

import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { access, readFile, readdir } from "node:fs/promises";

const indexHtml = await readFile(
  new URL("../index.html", import.meta.url),
  "utf8",
);
const requestMethods = [];
let server;
let baseUrl;

async function readCssFiles(relativePaths) {
  const sources = await Promise.all(
    relativePaths.map((path) =>
      readFile(new URL(path, import.meta.url), "utf8"),
    ),
  );
  return sources.join("\n");
}

before(async () => {
  server = createServer((request, response) => {
    requestMethods.push(request.method);

    const pathname = new URL(request.url || "/", "http://localhost").pathname;
    if (request.method !== "GET") {
      response.writeHead(405, { Allow: "GET" });
      response.end();
      return;
    }

    if (pathname !== "/" && pathname !== "/index.html") {
      response.writeHead(404);
      response.end();
      return;
    }

    response.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      Connection: "close",
    });
    response.end(indexHtml);
  });

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  baseUrl = `http://127.0.0.1:${server.address().port}/`;
});

after(async () => {
  if (!server?.listening) return;
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("home route serves the current Portuguese HTML document", async () => {
  const response = await fetch(baseUrl);
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") || "", /^text\/html\b/i);
  assert.match(html, /<!doctype html>/i);
  assert.match(html, /<html lang="pt-BR">/);
  assert.match(html, /<title>Engendrar/);
});

test("home links to the contact target and contains the contact form", async () => {
  const response = await fetch(baseUrl);
  const html = await response.text();
  const anchorTargets = [
    ...html.matchAll(/<a\b[^>]*href="#([^"]+)"[^>]*>/g),
  ].map(([, target]) => target);
  const elementIds = [...html.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id);

  assert.ok(anchorTargets.includes("contact"), "contact anchor should exist");
  assert.ok(
    elementIds.includes("contact"),
    "contact anchor target should exist",
  );
  assert.ok(/<form\b[^>]*id="contact-form"/.test(html));
  assert.ok(elementIds.includes("contact-submit"));
});

test("floating WhatsApp CTA uses the server-side env-driven endpoint outside the form", async () => {
  const whatsappCtas = [
    ...indexHtml.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi),
  ].filter(([, attributes]) =>
    /\bclass="[^"]*\bcontact-whatsapp-cta\b[^"]*"/i.test(attributes),
  );

  assert.equal(whatsappCtas.length, 1, "exactly one WhatsApp CTA should exist");
  const cta = whatsappCtas[0];
  const [, attributes, text] = cta;
  const href = attributes.match(/\bhref="([^"]+)"/i)?.[1];

  assert.equal(href, "/api/whatsapp");
  assert.doesNotMatch(indexHtml, /wa\.me\/553175592326/);
  assert.match(text, /WhatsApp/i);
  assert.match(attributes, /\bwhatsapp-float\b/i);
  assert.match(attributes, /\baria-label="Conversar pelo WhatsApp"/i);
  assert.doesNotMatch(
    attributes,
    /\btarget\s*=/i,
    "link should keep same-tab behavior",
  );
  assert.doesNotMatch(
    attributes,
    /\bformaction\s*=/i,
    "CTA must not submit the form",
  );

  const formStart = indexHtml.indexOf('<form id="contact-form"');
  const formEnd = indexHtml.indexOf("</form>", formStart);
  const mainEnd = indexHtml.indexOf("</main>");
  const footerStart = indexHtml.indexOf("<footer");
  assert.ok(formStart >= 0, "existing contact form should remain");
  assert.ok(formEnd > formStart, "contact form should close");
  assert.ok(cta.index > formEnd, "floating CTA should be outside the form");
  assert.ok(
    cta.index < mainEnd && mainEnd < footerStart,
    "floating CTA should be the sticky tail of <main>, before the footer",
  );

  const componentCss = await readCssFiles([
    "../assets/css/components/actions.css",
    "../assets/css/components/services.css",
    "../assets/css/components/projects.css",
    "../assets/css/components/modal.css",
    "../assets/css/components/forms.css",
  ]);
  assert.match(componentCss, /\.whatsapp-float\s*\{[^}]*position:\s*sticky/s);
  assert.match(componentCss, /--whatsapp-green:\s*#25d366/i);

  const baseCss = await readFile(
    new URL("../assets/css/base.css", import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(
    baseCss,
    /body\s*\{[^}]*padding-bottom/s,
    "body must not reserve blank space below the footer",
  );
});

test("smoke checks make no form submissions", () => {
  assert.ok(requestMethods.length > 0);
  assert.ok(requestMethods.every((method) => method === "GET"));
});

test("hero offers a compressed image while retaining the original fallback", async () => {
  const heroCss = await readFile(
    new URL("../assets/css/hero.css", import.meta.url),
    "utf8",
  );
  assert.match(heroCss, /hero-fallback\.png/);
  assert.match(heroCss, /hero-desktop\.webp/);
  assert.match(heroCss, /hero-mobile\.webp/);
  assert.equal(
    await pathExists(
      new URL("../assets/imgs/logo/hero-desktop.webp", import.meta.url),
    ),
    true,
  );
  assert.equal(
    await pathExists(
      new URL("../assets/imgs/logo/hero-mobile.webp", import.meta.url),
    ),
    true,
  );
});

test("hero image is discoverable early with responsive type-aware preloads", async () => {
  const html = await readFile(
    new URL("../index.html", import.meta.url),
    "utf8",
  );
  assert.match(
    html,
    /<link\s+rel="preload"\s+as="image"\s+href="assets\/imgs\/logo\/hero-mobile\.webp"\s+type="image\/webp"\s+media="\(max-width: 640px\)"\s+fetchpriority="high"\s*\/>/,
  );
  assert.match(
    html,
    /<link\s+rel="preload"\s+as="image"\s+href="assets\/imgs\/logo\/hero-desktop\.webp"\s+type="image\/webp"\s+media="\(min-width: 641px\)"\s+fetchpriority="high"\s*\/>/,
  );
});

test("browser regression installs context guard before navigating from blank", async () => {
  const script = await readFile(
    new URL("./home-browser-regression.js", import.meta.url),
    "utf8",
  );
  assert.match(script, /page\.context\(\)\.route\("\*\*\/\*"/);
  assert.match(script, /originalUrl\.protocol !== "about:"/);
  assert.ok(
    script.indexOf('page.context().route("**/*"') <
      script.indexOf("await page.goto("),
  );
  assert.doesNotMatch(script, /page\.request\./);
});

test("passive 3D cards do not override the viewer's reduced-motion default", async () => {
  const projects = await readFile(
    new URL(
      "../assets/js/features/projects/preview-loader.js",
      import.meta.url,
    ),
    "utf8",
  );
  assert.doesNotMatch(projects, /autoRotate\s*:\s*true/);
  const viewer = [
    await readFile(
      new URL("../assets/js/features/viewer/scene.js", import.meta.url),
      "utf8",
    ),
    await readFile(
      new URL("../assets/js/features/viewer/controls.js", import.meta.url),
      "utf8",
    ),
    await readFile(
      new URL("../assets/js/features/viewer/index.js", import.meta.url),
      "utf8",
    ),
  ].join("\n");
  assert.match(
    viewer,
    /options\.autoRotate\s*===\s*undefined\s*\?\s*!motionPreference\.matches\s*:\s*options\.autoRotate/,
  );
  assert.match(
    viewer,
    /motionPreference\.addEventListener\("change", syncAutoRotate\)/,
  );
  assert.match(
    viewer,
    /motionPreference\.removeEventListener\("change", syncAutoRotate\)/,
  );
});

async function readStyleAndScriptTree(directoryUrl) {
  const entries = await readdir(directoryUrl, { withFileTypes: true });
  const contents = await Promise.all(
    entries.map(async (entry) => {
      const entryUrl = new URL(
        `${entry.name}${entry.isDirectory() ? "/" : ""}`,
        directoryUrl,
      );
      if (entry.isDirectory()) return readStyleAndScriptTree(entryUrl);
      if (!/\.(?:css|js)$/i.test(entry.name)) return "";
      return readFile(entryUrl, "utf8");
    }),
  );

  return contents.flat().join("\n");
}

async function pathExists(pathUrl) {
  try {
    await access(pathUrl);
    return true;
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

test("custom gear cursor and native-cursor hiding are absent from active assets", async () => {
  const html = await readFile(
    new URL("../index.html", import.meta.url),
    "utf8",
  );
  const appSources = await readStyleAndScriptTree(
    new URL("../assets/", import.meta.url),
  );
  const activeSource = `${html}\n${appSources}`;

  assert.doesNotMatch(
    activeSource,
    /mech-cursor|initCursor|cursor\s*:\s*none|--cursor-(?:color|border|shadow|hub-color)/i,
  );
  assert.doesNotMatch(html, /assets\/css\/cursor\.css/i);
  assert.doesNotMatch(
    await readFile(new URL("../assets/js/main.js", import.meta.url), "utf8"),
    /cursor\.js|initCursor/i,
  );
  assert.equal(
    await pathExists(new URL("../assets/js/cursor.js", import.meta.url)),
    false,
  );
  assert.equal(
    await pathExists(new URL("../assets/css/cursor.css", import.meta.url)),
    false,
  );
});

test("cursor styles preserve action, text-entry, disabled, and loading semantics", async () => {
  const baseCss = await readFile(
    new URL("../assets/css/base.css", import.meta.url),
    "utf8",
  );
  const componentCss = await readCssFiles([
    "../assets/css/components/actions.css",
    "../assets/css/components/services.css",
    "../assets/css/components/projects.css",
    "../assets/css/components/modal.css",
    "../assets/css/components/forms.css",
  ]);

  assert.match(baseCss, /a\[href\][^{}]*\{[^}]*cursor:\s*pointer/s);
  assert.match(
    baseCss,
    /button:not\(:disabled\)[^{}]*\{[^}]*cursor:\s*pointer/s,
  );
  assert.match(
    baseCss,
    /button:not\(:disabled\):not\(\[aria-disabled="true"\]\)[^{}]*\{[^}]*cursor:\s*pointer/s,
  );
  assert.match(
    baseCss,
    /select:not\(:disabled\):not\(\[aria-disabled="true"\]\)[^{}]*\{[^}]*cursor:\s*pointer/s,
  );
  assert.match(baseCss, /input\[type="text"\][^{}]*\{[^}]*cursor:\s*text/s);
  assert.match(
    baseCss,
    /input\[type="text"\]:not\(:disabled\):not\(\[aria-disabled="true"\]\)[^{}]*\{[^}]*cursor:\s*text/s,
  );
  assert.match(baseCss, /textarea[^{}]*\{[^}]*cursor:\s*text/s);
  assert.match(
    baseCss,
    /textarea:not\(:disabled\):not\(\[aria-disabled="true"\]\)[^{}]*\{[^}]*cursor:\s*text/s,
  );
  assert.match(baseCss, /:disabled[^{}]*\{[^}]*cursor:\s*not-allowed/s);
  assert.match(baseCss, /input:disabled[^{}]*\{[^}]*cursor:\s*not-allowed/s);
  assert.match(baseCss, /textarea:disabled[^{}]*\{[^}]*cursor:\s*not-allowed/s);
  assert.match(
    baseCss,
    /button\[aria-disabled="true"\][^{}]*\{[^}]*cursor:\s*not-allowed/s,
  );
  assert.match(
    baseCss,
    /select\[aria-disabled="true"\][^{}]*\{[^}]*cursor:\s*not-allowed/s,
  );
  assert.match(
    baseCss,
    /input\[aria-disabled="true"\][^{}]*\{[^}]*cursor:\s*not-allowed/s,
  );
  assert.match(
    baseCss,
    /textarea\[aria-disabled="true"\][^{}]*\{[^}]*cursor:\s*not-allowed/s,
  );
  assert.match(
    componentCss,
    /\.btn-primary:disabled\s*\{[^}]*cursor:\s*progress/s,
  );
});

test("primary CTA and field focus indicators use a high-contrast visible outline", async () => {
  const componentCss = await readCssFiles([
    "../assets/css/components/actions.css",
    "../assets/css/components/forms.css",
  ]);

  assert.match(
    componentCss,
    /\.btn-primary:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--fg\)/s,
  );
  assert.match(
    componentCss,
    /\.field input:focus-visible,\s*\.field textarea:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--fg\)/s,
  );
  assert.match(
    componentCss,
    /\.btn-primary:hover\s*\{[^}]*background:\s*var\(--accent-strong\)/s,
  );
  assert.doesNotMatch(
    componentCss,
    /outline:\s*2px solid rgba\(17,\s*22,\s*27,\s*0\.12\)/,
    "low-contrast focus outline must not remain",
  );
  assert.doesNotMatch(
    componentCss,
    /\.field input:focus[^{}]*\{[^}]*outline:\s*none/s,
    "field focus must not suppress the outline",
  );
});

test("footer copy contrast and brand accessible name match the visible label", async () => {
  const layoutCss = await readCssFiles([
    "../assets/css/layout/header.css",
    "../assets/css/layout/sections.css",
    "../assets/css/layout/footer.css",
  ]);
  assert.match(
    layoutCss,
    /\.footer-copy\s*\{[^}]*color:\s*var\(--fg-soft\)/s,
    "footer copy must use a color with sufficient contrast",
  );

  const html = await readFile(
    new URL("../index.html", import.meta.url),
    "utf8",
  );
  assert.match(
    html,
    /<a\s+class="brand"\s+[\s\S]*?aria-label="[^"]*Engendrar[^"]*Soluções Mecânicas[^"]*"/,
    "brand accessible name must include the visible label text",
  );
});
