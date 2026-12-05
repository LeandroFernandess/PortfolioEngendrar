/**
 * @file dom.js
 * @summary Reusable DOM helper utilities.
 */

/**
 * Shortcut for querySelector.
 * @param {string} selector CSS selector.
 * @param {ParentNode} [parent=document] Search context.
 * @returns {HTMLElement|null} First matching element.
 */
export function qs(selector, parent = document) {
  return parent.querySelector(selector);
}

/**
 * Shortcut for querySelectorAll that returns an Array for easier iteration.
 * @param {string} selector CSS selector.
 * @param {ParentNode} [parent=document] Search context.
 * @returns {Array<HTMLElement>} Element list.
 */
export function qsa(selector, parent = document) {
  return Array.from(parent.querySelectorAll(selector));
}

/**
 * Creates an element with optional attributes and children.
 * @param {string} tag Element tag (for example, "div").
 * @param {Record<string, string>} [attrs] Attributes to set.
 * @param {Array<Node|string>} [children] Children to append.
 * @returns {HTMLElement} Created element.
 */
export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "class") node.className = value;
    else if (key === "html") node.innerHTML = value;
    else node.setAttribute(key, value);
  }
  for (const child of [].concat(children)) {
    if (child == null) continue;
    node.append(
      child.nodeType ? child : document.createTextNode(String(child)),
    );
  }
  return node;
}
