/**
 * @file home-browser-regression.js
 * @summary Browser regression check for home content and critical assets.
 */

async (page) => {
  const originalUrl = new URL(page.url());
  if (
    originalUrl.protocol !== "about:" ||
    originalUrl.pathname !== "blank" ||
    !originalUrl.hash
  ) {
    throw new Error(
      "Open about:blank#http://localhost:4317/ before running this test.",
    );
  }
  const target = new URL(originalUrl.hash.slice(1));
  if (
    target.protocol !== "http:" ||
    !["127.0.0.1", "localhost"].includes(target.hostname)
  ) {
    throw new Error("This test can only run against a local HTTP server.");
  }
  const origin = target.origin;
  if (page.context().serviceWorkers().length) {
    throw new Error(
      "The context contains a service worker; use a clean session.",
    );
  }
  const consoleErrors = [];
  const pageErrors = [];
  const unsafeRequests = [];
  const imageResponses = [];
  let serviceWorkerAppeared = false;
  page.context().on("serviceworker", () => {
    serviceWorkerAppeared = true;
  });
  page.on("response", (response) => {
    const url = new URL(response.url());
    if (
      url.origin === origin &&
      /\/assets\/imgs\/logo\/hero-(?:desktop|mobile)\.webp$/.test(url.pathname)
    ) {
      imageResponses.push(response.status());
    }
  });
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.context().route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (
      url.hostname === "wa.me" ||
      url.pathname === "/api/contact" ||
      request.method() !== "GET" ||
      (request.isNavigationRequest() && url.origin !== origin)
    ) {
      unsafeRequests.push(`${request.method()} ${url.origin}${url.pathname}`);
      await route.abort();
      return;
    }
    await route.continue();
  });
  await page.goto(`${origin}/`, { waitUntil: "load" });
  if (
    page.context().serviceWorkers().length ||
    (await page.evaluate(() => Boolean(navigator.serviceWorker?.controller)))
  ) {
    throw new Error(
      "Service worker active: interception does not guarantee network coverage.",
    );
  }
  await page
    .locator(".project-card")
    .first()
    .waitFor({ state: "attached", timeout: 15000 });
  const state = await page.evaluate(() => {
    const background = getComputedStyle(
      document.querySelector(".hero-bg"),
    ).backgroundImage;
    const imageRequests = performance
      .getEntriesByType("resource")
      .filter((entry) =>
        /hero-(?:desktop|mobile|fallback)\.(?:webp|png)/.test(entry.name),
      )
      .map((entry) => ({ url: entry.name, duration: entry.duration }));
    const cards = document.querySelectorAll(".project-card").length;
    return {
      title: document.title,
      heading: document
        .querySelector("h1")
        ?.textContent.trim()
        .replace(/\s+/g, " "),
      background,
      imageRequests,
      cards,
      contactForm: Boolean(document.querySelector("#contact-form")),
      contactLink: Boolean(document.querySelector('nav a[href="#contact"]')),
      viewport: { width: innerWidth, height: innerHeight },
      horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 1,
    };
  });
  if (
    !state.title.includes("Engendrar") ||
    !state.heading ||
    !state.contactForm ||
    !state.contactLink ||
    state.cards === 0
  ) {
    throw new Error(`Initial content missing: ${JSON.stringify(state)}`);
  }
  if (
    !/hero-(?:desktop|mobile)\.webp/.test(state.background) ||
    state.imageRequests.length !== 1
  ) {
    throw new Error(
      `Critical image missing or duplicated: ${JSON.stringify(state.imageRequests)}`,
    );
  }
  if (imageResponses.length !== 1 || imageResponses[0] !== 200) {
    throw new Error(
      `Unexpected critical image response: ${JSON.stringify(imageResponses)}`,
    );
  }
  if (state.horizontalOverflow)
    throw new Error(`Horizontal overflow: ${JSON.stringify(state.viewport)}`);
  await page.locator('nav a[href="#about"]').click();
  await page.waitForFunction(() => location.hash === "#about");
  await page.waitForTimeout(300);
  if (
    unsafeRequests.length ||
    consoleErrors.length ||
    pageErrors.length ||
    serviceWorkerAppeared ||
    page.context().serviceWorkers().length
  ) {
    throw new Error(
      `Failures: ${JSON.stringify({ unsafeRequests, consoleErrors, pageErrors, serviceWorkerAppeared })}`,
    );
  }
  return {
    ...state,
    imageHttpStatus: imageResponses[0],
    aboutNavigation: true,
    unsafeRequests,
    consoleErrors,
    pageErrors,
  };
};
