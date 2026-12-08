/**
 * @file focus-contrast-browser-check.js
 * @summary Browser check for focus visibility and contrast.
 */

async (page) => {
  await page.waitForFunction(() => document.readyState === "complete");
  await page.locator("#contact-form").waitFor({ state: "attached" });

  const measureFocus = (target) =>
    target.evaluate((element) => {
      const parse = (value) => {
        const match = value.match(/rgba?\(([^)]+)\)/i);
        if (!match) return null;
        const [r, g, b] = match[1].split(",").slice(0, 3).map(Number);
        return [r, g, b];
      };
      const luminance = ([r, g, b]) => {
        const channel = (value) => {
          const c = value / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        };
        return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
      };
      const contrast = (a, b) => {
        const la = luminance(a);
        const lb = luminance(b);
        const hi = Math.max(la, lb);
        const lo = Math.min(la, lb);
        return (hi + 0.05) / (lo + 0.05);
      };
      const style = getComputedStyle(element);
      const outline = parse(style.outlineColor) || [0, 0, 0];
      const background = parse(style.backgroundColor) || [255, 255, 255];
      const section = element.closest("section");
      const pageBackground = parse(
        section ? getComputedStyle(section).backgroundColor : "",
      ) ||
        parse(getComputedStyle(document.body).backgroundColor) || [
          255, 255, 255,
        ];
      return {
        element: element.id || element.className,
        focusVisible: element.matches(":focus-visible"),
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
        outlineColor: style.outlineColor,
        outlineContrastPage: contrast(outline, pageBackground),
        outlineContrastComponent: contrast(outline, background),
        backgroundColor: style.backgroundColor,
        sectionBackground: section
          ? getComputedStyle(section).backgroundColor
          : null,
      };
    });

  await page.locator(".footer-linkedin").focus();
  await page.keyboard.press("Shift+Tab");
  const cta = await measureFocus(page.locator("a.contact-whatsapp-cta"));
  if (!String(cta.element).includes("contact-whatsapp-cta")) {
    throw new Error(
      `Tab did not focus the WhatsApp CTA: ${JSON.stringify(cta)}`,
    );
  }

  await page.locator("#company").click();
  const field = await measureFocus(page.locator("#company"));
  if (field.element !== "company") {
    throw new Error(
      `Click did not focus the company field: ${JSON.stringify(field)}`,
    );
  }

  for (const [name, result] of [
    ["CTA", cta],
    ["field", field],
  ]) {
    if (!result.focusVisible)
      throw new Error(`${name} focus is not :focus-visible`);
    if (result.outlineStyle !== "solid" || result.outlineWidth !== "2px") {
      throw new Error(
        `${name} outline is not 2px solid: ${JSON.stringify(result)}`,
      );
    }
    if (result.outlineContrastPage < 3 || result.outlineContrastComponent < 3) {
      throw new Error(
        `${name} focus outline contrast is below 3:1: ${JSON.stringify(result)}`,
      );
    }
  }

  return {
    cta,
    field,
    viewport: await page.evaluate(() => ({
      width: innerWidth,
      height: innerHeight,
    })),
  };
};
