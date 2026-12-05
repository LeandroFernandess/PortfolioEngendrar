/**
 * @file cursor-browser-check.js
 * @summary Browser check for native cursor semantics.
 */

async (page) => {
  await page.waitForFunction(() => document.readyState === "complete");
  await page.locator("#contact-form").waitFor({ state: "attached" });
  await page.waitForTimeout(750);

  const initialState = await page.evaluate(() => {
    const actionLink = document.querySelector('a[href="#contact"]');
    const actionButton = document.querySelector("#contact-submit");
    const textInput = document.querySelector("#company");
    const textArea = document.querySelector("#message");
    const disabledButton = document.createElement("button");
    const cursorProbe = document.createElement("div");
    const ariaDisabledInput = document.createElement("input");
    const ariaDisabledTextArea = document.createElement("textarea");
    const ariaDisabledButton = document.createElement("button");
    const ariaDisabledSelect = document.createElement("select");
    const enabledSelect = document.createElement("select");
    const disabledSelect = document.createElement("select");
    const ariaDisabledRoleButton = document.createElement("div");
    const disabledInput = document.createElement("input");
    const disabledTextArea = document.createElement("textarea");
    cursorProbe.style.cssText = "position:fixed;left:-9999px;top:0";
    disabledButton.type = "button";
    disabledButton.disabled = true;
    ariaDisabledInput.type = "text";
    ariaDisabledInput.setAttribute("aria-disabled", "true");
    ariaDisabledTextArea.setAttribute("aria-disabled", "true");
    ariaDisabledButton.type = "button";
    ariaDisabledButton.setAttribute("aria-disabled", "true");
    ariaDisabledSelect.setAttribute("aria-disabled", "true");
    disabledSelect.disabled = true;
    ariaDisabledRoleButton.setAttribute("role", "button");
    ariaDisabledRoleButton.setAttribute("aria-disabled", "true");
    disabledInput.type = "text";
    disabledInput.disabled = true;
    disabledTextArea.disabled = true;
    cursorProbe.append(
      ariaDisabledInput,
      ariaDisabledTextArea,
      ariaDisabledButton,
      ariaDisabledSelect,
      enabledSelect,
      disabledSelect,
      ariaDisabledRoleButton,
      disabledInput,
      disabledTextArea,
    );
    document.body.append(disabledButton);
    document.body.append(cursorProbe);

    const enabledSubmitCursor = getComputedStyle(actionButton).cursor;
    const submitWasDisabled = actionButton.disabled;
    actionButton.disabled = true;
    const state = {
      customCursorCount: document.querySelectorAll(".mech-cursor").length,
      bodyCursor: getComputedStyle(document.body).cursor,
      actionLinkCursor: actionLink ? getComputedStyle(actionLink).cursor : null,
      actionButtonCursor: enabledSubmitCursor,
      textInputCursor: getComputedStyle(textInput).cursor,
      textAreaCursor: getComputedStyle(textArea).cursor,
      ariaDisabledInputCursor: getComputedStyle(ariaDisabledInput).cursor,
      ariaDisabledTextAreaCursor: getComputedStyle(ariaDisabledTextArea).cursor,
      ariaDisabledButtonCursor: getComputedStyle(ariaDisabledButton).cursor,
      ariaDisabledSelectCursor: getComputedStyle(ariaDisabledSelect).cursor,
      enabledSelectCursor: getComputedStyle(enabledSelect).cursor,
      disabledSelectCursor: getComputedStyle(disabledSelect).cursor,
      ariaDisabledRoleButtonCursor: getComputedStyle(ariaDisabledRoleButton)
        .cursor,
      disabledTextInputCursor: getComputedStyle(disabledInput).cursor,
      disabledTextAreaCursor: getComputedStyle(disabledTextArea).cursor,
      disabledCursor: getComputedStyle(disabledButton).cursor,
      loadingSubmitCursor: getComputedStyle(actionButton).cursor,
      formPresent: Boolean(document.querySelector("#contact-form")),
      projectCardCount: document.querySelectorAll(".project-card").length,
      hasTouch: navigator.maxTouchPoints > 0,
      coarsePointer: matchMedia("(pointer: coarse)").matches,
      reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
      rootScrollBehavior: getComputedStyle(document.documentElement)
        .scrollBehavior,
    };

    actionButton.disabled = submitWasDisabled;
    disabledButton.remove();
    cursorProbe.remove();
    return state;
  });

  const errors = [];
  if (initialState.customCursorCount !== 0)
    errors.push("custom cursor element remains");
  if (initialState.bodyCursor === "none")
    errors.push("native cursor is hidden on body");
  if (initialState.actionLinkCursor !== "pointer")
    errors.push("contact link is not a pointer");
  if (initialState.actionButtonCursor !== "pointer")
    errors.push("enabled submit button is not a pointer");
  if (initialState.textInputCursor !== "text")
    errors.push("editable input is not a text cursor");
  if (initialState.textAreaCursor !== "text")
    errors.push("editable textarea is not a text cursor");
  if (initialState.ariaDisabledInputCursor !== "not-allowed")
    errors.push("ARIA-disabled input lacks unavailable cursor");
  if (initialState.ariaDisabledTextAreaCursor !== "not-allowed")
    errors.push("ARIA-disabled textarea lacks unavailable cursor");
  if (initialState.ariaDisabledButtonCursor !== "not-allowed")
    errors.push("ARIA-disabled button lacks unavailable cursor");
  if (initialState.ariaDisabledSelectCursor !== "not-allowed")
    errors.push("ARIA-disabled select lacks unavailable cursor");
  if (initialState.enabledSelectCursor !== "pointer")
    errors.push("enabled select is not a pointer");
  if (initialState.disabledSelectCursor !== "not-allowed")
    errors.push("disabled select lacks unavailable cursor");
  if (initialState.ariaDisabledRoleButtonCursor !== "not-allowed")
    errors.push("ARIA-disabled role button lacks unavailable cursor");
  if (initialState.disabledTextInputCursor !== "not-allowed")
    errors.push("disabled input lacks unavailable cursor");
  if (initialState.disabledTextAreaCursor !== "not-allowed")
    errors.push("disabled textarea lacks unavailable cursor");
  if (initialState.disabledCursor !== "not-allowed")
    errors.push("disabled control lacks unavailable cursor");
  if (initialState.loadingSubmitCursor !== "progress")
    errors.push("loading submit lost progress cursor");
  if (!initialState.formPresent) errors.push("contact form is missing");
  if (initialState.projectCardCount === 0)
    errors.push("project cards did not initialize");
  if (errors.length)
    throw new Error(`${errors.join("; ")} — ${JSON.stringify(initialState)}`);

  const aboutLink = page.locator('nav a[href="#about"]');
  if (initialState.hasTouch || initialState.coarsePointer) {
    await aboutLink.tap();
  } else {
    await aboutLink.click();
  }
  await page.waitForFunction(() => location.hash === "#about");
  await page.evaluate(() => document.activeElement?.blur());
  let focusedField = "";
  for (let tab = 0; tab < 64 && focusedField !== "company"; tab += 1) {
    await page.keyboard.press("Tab");
    focusedField = await page.evaluate(() => document.activeElement?.id || "");
  }
  if (focusedField !== "company")
    throw new Error(
      `keyboard focus did not reach the editable field: ${focusedField}`,
    );
  await page.waitForTimeout(350);
  const focusState = await page.locator("#company").evaluate((field) => {
    const boxShadow = getComputedStyle(field).boxShadow;
    const rgba = boxShadow.match(/rgba\(([^)]+)\)/i);
    const alpha = rgba ? Number(rgba[1].split(",").at(-1)) : 1;
    return {
      boxShadow,
      focusVisible: field.matches(":focus-visible"),
      visibleIndicator: boxShadow !== "none" && alpha > 0,
    };
  });
  if (!focusState.visibleIndicator)
    throw new Error(
      "keyboard focus indicator is not visible on the editable field",
    );
  if (
    initialState.reducedMotion &&
    initialState.rootScrollBehavior !== "auto"
  ) {
    throw new Error(
      `reduced-motion did not disable smooth scrolling: ${initialState.rootScrollBehavior}`,
    );
  }

  return {
    ...initialState,
    aboutAnchorActivated: true,
    focusedField,
    focusBoxShadow: focusState.boxShadow,
    focusVisible: focusState.focusVisible,
    viewport: await page.evaluate(() => ({
      width: innerWidth,
      height: innerHeight,
    })),
  };
};
