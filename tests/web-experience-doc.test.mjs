/**
 * @file web-experience-doc.test.mjs
 * @summary Checks the bilingual web experience documentation.
 */

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const doc = await readFile(
  new URL("../docs/WEB_EXPERIENCE.md", import.meta.url),
  "utf8",
);
const gitignore = await readFile(
  new URL("../.gitignore", import.meta.url),
  "utf8",
);

const WHATSAPP_ENDPOINT = "/api/whatsapp";
const WHATSAPP_MESSAGE = "Olá, gostaria de solicitar um orçamento!";

test("documentation contains PT-BR and EN-US sections with equivalent topics", () => {
  assert.match(doc, /^## PT-BR$/m);
  assert.match(doc, /^## EN-US$/m);

  const requiredHeadings = [
    /^### 1\. Contexto e objetivo$/m,
    /^### 2\. O que foi implementado$/m,
    /^### 4\. Desempenho: método, resultados e limites$/m,
    /^### 5\. Segurança e privacidade$/m,
    /^### 6\. Acessibilidade e responsividade$/m,
    /^### 9\. Limitações e pendências$/m,
    /^### 1\. Context and objective$/m,
    /^### 2\. What was implemented$/m,
    /^### 4\. Performance: method, results and limits$/m,
    /^### 5\. Security and privacy$/m,
    /^### 6\. Accessibility and responsiveness$/m,
    /^### 9\. Limitations and pending items$/m,
  ];
  for (const heading of requiredHeadings) assert.match(doc, heading);
});

test("documentation records the env-driven WhatsApp endpoint and message in both languages", () => {
  assert.equal(
    doc.split(WHATSAPP_ENDPOINT).length - 1 >= 2,
    true,
    "the endpoint should appear in both language sections",
  );
  assert.equal(doc.split(WHATSAPP_MESSAGE).length - 1 >= 2, true);
  assert.match(doc, /NUMERO_WHATSAPP/);
  assert.doesNotMatch(doc, /wa\.me\/553175592326/);
  assert.match(doc, /mesma aba|same-tab/i);
  assert.match(doc, /não envia mensagem|does not send a message/i);
  assert.match(doc, /titularidade|ownership|NUMERO_WHATSAPP/i);
});

test("documentation separates local lab evidence from field and production data", () => {
  assert.match(doc, /laboratório local|local laboratory/i);
  assert.match(doc, /CrUX/i);
  assert.match(doc, /RUM/i);
  assert.match(doc, /INP/i);
  assert.match(doc, /não houve medição de produção|no production/i);
  assert.match(doc, /LCP mobile|mobile LCP/i);
  assert.match(doc, /2,551 s|2\.551 s/);
});

test("documentation lists commands actually used and marks pending items", () => {
  assert.match(doc, /npm test/);
  assert.match(doc, /lighthouse http:\/\/127\.0\.0\.1:4317\//);
  assert.match(doc, /playwright-cli/);
  assert.match(doc, /npm audit --json --ignore-scripts/);
  assert.match(doc, /git diff --check/);
  assert.match(doc, /Pendências|Pending items/i);
});

test("documentation records the resolved focus-contrast finding with measured ratios", () => {
  assert.match(doc, /16,95:1|16\.95:1/);
  assert.match(doc, /7,25:1|7\.25:1/);
  assert.match(doc, /18,88:1|18\.88:1/);
  assert.match(doc, /não é certificação WCAG|not a full WCAG certification/i);
  assert.doesNotMatch(
    doc,
    /abaixo do critério de 3:1|below the 3:1 criterion/i,
  );
});

test("documentation has no unresolved placeholders presented as completed results", () => {
  assert.doesNotMatch(doc, /\b(?:TBD|TODO|FIXME)\b/);
  assert.doesNotMatch(doc, /lorem ipsum/i);
  assert.doesNotMatch(doc, /a preencher|to be filled in/i);
});

test("git ignore policy tracks only the approved bilingual document in docs/", () => {
  assert.match(gitignore, /^docs\/\*$/m);
  assert.match(gitignore, /^!docs\/WEB_EXPERIENCE\.md$/m);
  assert.doesNotMatch(gitignore, /^docs\/$/m);
});
