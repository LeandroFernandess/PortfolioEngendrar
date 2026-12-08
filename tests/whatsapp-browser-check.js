/**
 * @file whatsapp-browser-check.js
 * @summary Browser check for the floating WhatsApp CTA.
 */

async (page) => {
  const expectedHref = "/api/whatsapp";
  await page.waitForFunction(() => document.readyState === "complete");
  await page.locator("#contact-form").waitFor({ state: "attached" });

  const link = page.locator("a.contact-whatsapp-cta");
  await link.waitFor({ state: "visible", timeout: 3000 });
  const accessibleLink = page.getByRole("link", {
    name: "Conversar pelo WhatsApp",
    exact: true,
  });
  if ((await accessibleLink.count()) !== 1)
    throw new Error(
      "accessible WhatsApp link name/role is missing or duplicated",
    );
  const href = await link.getAttribute("href");
  if (href !== expectedHref)
    throw new Error(`unexpected WhatsApp href: ${href}`);

  const initialState = await link.evaluate((anchor) => {
    const form = document.querySelector("#contact-form");
    return {
      text: anchor.textContent.trim(),
      target: anchor.getAttribute("target"),
      insideForm: Boolean(anchor.closest("form")),
      formContainsLink: Boolean(form?.contains(anchor)),
      linkContainsForm: Boolean(form && anchor.contains(form)),
      formPresent: Boolean(form),
      headerContactLinkPresent: Boolean(
        document.querySelector('nav a[href="#contact"]'),
      ),
      hasTouch: navigator.maxTouchPoints > 0,
      coarsePointer: matchMedia("(pointer: coarse)").matches,
    };
  });
  if (initialState.text !== "WhatsApp")
    throw new Error(`unexpected visible label: ${initialState.text}`);
  if (initialState.target)
    throw new Error(
      `expected same-tab link, got target=${initialState.target}`,
    );
  if (
    initialState.insideForm ||
    initialState.formContainsLink ||
    initialState.linkContainsForm
  ) {
    throw new Error(
      "WhatsApp link and email form must be separate, non-nested elements",
    );
  }
  if (!initialState.formPresent || !initialState.headerContactLinkPresent)
    throw new Error("existing contact paths are missing");

  await page.locator(".footer-linkedin").focus();
  await page.keyboard.press("Shift+Tab");
  const focusedState = await page.evaluate(() => {
    const active = document.activeElement;
    const style = getComputedStyle(active);
    const rect = active.getBoundingClientRect();
    return {
      isWhatsAppLink: active.matches("a.contact-whatsapp-cta"),
      focusVisible: active.matches(":focus-visible"),
      position: style.position,
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth,
      boxShadow: style.boxShadow,
      viewport: { width: innerWidth, height: innerHeight },
      bounds: {
        left: rect.left,
        right: rect.right,
        top: rect.top,
        bottom: rect.bottom,
        width: rect.width,
        height: rect.height,
      },
    };
  });
  if (!focusedState.isWhatsAppLink || !focusedState.focusVisible)
    throw new Error(`keyboard focus failed: ${JSON.stringify(focusedState)}`);
  if (focusedState.position !== "sticky")
    throw new Error(
      `floating CTA is not sticky: ${JSON.stringify(focusedState)}`,
    );
  if (focusedState.outlineStyle === "none" && focusedState.boxShadow === "none")
    throw new Error("keyboard focus indicator is missing");
  if (
    focusedState.bounds.left < 0 ||
    focusedState.bounds.right > focusedState.viewport.width + 1 ||
    focusedState.bounds.top < 0 ||
    focusedState.bounds.bottom > focusedState.viewport.height + 1
  ) {
    throw new Error(`CTA overflows viewport: ${JSON.stringify(focusedState)}`);
  }
  if (focusedState.bounds.width < 44 || focusedState.bounds.height < 44)
    throw new Error(
      `CTA touch target is too small: ${JSON.stringify(focusedState.bounds)}`,
    );

  await page.route("https://wa.me/**", (route) => route.abort());
  const beforeUrl = page.url();
  await page.evaluate(() => {
    const link = document.querySelector("a.contact-whatsapp-cta");
    const form = document.querySelector("#contact-form");
    window.__whatsappActivated = false;
    window.__contactSubmitted = false;
    link.addEventListener(
      "click",
      (event) => {
        event.preventDefault();
        window.__whatsappActivated = true;
      },
      { once: true },
    );
    form.addEventListener(
      "submit",
      (event) => {
        event.preventDefault();
        window.__contactSubmitted = true;
      },
      { once: true },
    );
  });
  const observedRequests = [];
  page.on("request", (request) => {
    const url = request.url();
    if (
      url.startsWith("https://wa.me/") ||
      new URL(url).pathname === "/api/contact"
    )
      observedRequests.push(url);
  });
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => window.__whatsappActivated === true, null, {
    timeout: 1500,
  });
  const activationState = await page.evaluate(() => ({
    intercepted: window.__whatsappActivated === true,
    formSubmitted: window.__contactSubmitted === true,
  }));
  if (!activationState.intercepted || activationState.formSubmitted)
    throw new Error(
      `unsafe activation state: ${JSON.stringify(activationState)}`,
    );
  if (page.url() !== beforeUrl)
    throw new Error(`test navigated away from local page: ${page.url()}`);

  let touchActivationState = null;
  if (initialState.hasTouch) {
    await page.evaluate(() => {
      window.__whatsappTouchActivated = false;
      document.querySelector("a.contact-whatsapp-cta").addEventListener(
        "click",
        (event) => {
          event.preventDefault();
          window.__whatsappTouchActivated = true;
        },
        { once: true },
      );
    });
    await link.tap();
    await page.waitForFunction(
      () => window.__whatsappTouchActivated === true,
      null,
      { timeout: 1500 },
    );
    touchActivationState = await page.evaluate(
      () => window.__whatsappTouchActivated === true,
    );
    if (!touchActivationState)
      throw new Error("touch activation was not intercepted");
    if (page.url() !== beforeUrl)
      throw new Error(
        `touch test navigated away from local page: ${page.url()}`,
      );
  }
  if (observedRequests.length)
    throw new Error(
      `unexpected external/API request: ${observedRequests.join(", ")}`,
    );

  return {
    ...initialState,
    ...focusedState,
    ...activationState,
    href,
    touchActivationState,
    remainedLocal: true,
    observedRequests,
  };
};
