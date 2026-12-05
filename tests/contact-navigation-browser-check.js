/**
 * @file contact-navigation-browser-check.js
 * @summary Browser check for contact navigation and viewport positioning.
 */

async (page) => {
  await page.route("https://wa.me/**", (route) => route.abort());
  const base = new URL(page.url());
  base.hash = "";
  const results = [];
  for (const selector of [
    'nav a[href="#contact"]',
    '.header-cta[href="#contact"]',
  ]) {
    await page.goto(base.href, { waitUntil: "load" });
    await page.locator(".project-card").first().waitFor({ state: "attached" });
    await page.evaluate(() => {
      window.__contactScrollEnded = false;
      document.addEventListener(
        "scrollend",
        () => {
          window.__contactScrollEnded = true;
        },
        { once: true },
      );
    });
    await page.locator(selector).click();
    await page.waitForFunction(() => window.__contactScrollEnded, null, {
      timeout: 12000,
    });
    await page.waitForFunction(
      () => {
        const heading = document
          .querySelector("#contact-title")
          .getBoundingClientRect();
        const header = document
          .querySelector("#site-header")
          .getBoundingClientRect();
        return (
          location.hash === "#contact" &&
          heading.top >= header.bottom &&
          heading.bottom <= innerHeight
        );
      },
      null,
      { timeout: 12000 },
    );
    const state = await page.evaluate(() => ({
      hash: location.hash,
      top: document.querySelector("#contact").getBoundingClientRect().top,
      viewportHeight: innerHeight,
    }));
    results.push({ selector, ...state });
  }
  await page.goto(`${base.href}#contact`, { waitUntil: "load" });
  await page.waitForFunction(
    () => {
      const rect = document.querySelector("#contact").getBoundingClientRect();
      return rect.top < innerHeight && rect.bottom > 0;
    },
    null,
    { timeout: 12000 },
  );
  return { results, directHash: true };
};
