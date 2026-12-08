/**
 * @file features/hero/index.js
 * @summary Initializes the optional hero Three.js scene and its lifecycle.
 */

import { HeroScene } from "./HeroScene.js";
import { HeroCameraRig } from "./HeroCameraRig.js";
import { HeroAnimationLoop } from "./HeroAnimationLoop.js";

/**
 * Initializes the hero 3D scene when the canvas is present.
 * @returns {Promise<void>}
 */
export async function initHero() {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas) return;

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const isMobile = isCoarsePointer || window.innerWidth < 768;
  const perfProfile = isMobile ? "low" : "high";

  let THREE;
  try {
    THREE = await import("three");
  } catch (err) {
    console.warn("[hero] Three.js unavailable:", err);
    return;
  }

  const hero = new HeroScene(THREE, {
    canvas,
    isMobile,
    isCoarsePointer,
    perfProfile,
  });

  const themeObserver = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (
        mutation.type === "attributes" &&
        mutation.attributeName === "data-theme"
      ) {
        const theme = document.documentElement.getAttribute("data-theme");
        hero.applyTheme(theme === "light" ? "light" : "dark");
      }
    }
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  let gsap = null;
  if (!reduceMotion) {
    try {
      gsap = await import("https://cdn.jsdelivr.net/npm/gsap@3.13.0/+esm").then(
        (m) => m.default,
      );
    } catch (err) {
      console.warn("[hero] GSAP unavailable:", err);
    }
  }

  if (gsap) {
    const { emblem, ringA, ringB, background } = hero;
    gsap.set(emblem.scale, { x: 0.85, y: 0.85, z: 0.85 });
    gsap.set(emblem.position, { y: 0.6 });
    gsap.from(emblem.rotation, {
      y: -Math.PI * 0.25,
      duration: 1.6,
      ease: "power3.out",
    });
    const timeline = gsap.timeline({
      defaults: { ease: "power3.out", duration: 1.4 },
    });
    timeline
      .to(emblem.scale, { x: 1, y: 1, z: 1, duration: 1.6 }, 0)
      .to(emblem.position, { y: 0, duration: 1.3 }, 0)
      .fromTo(
        [ringA, ringB],
        { material: { opacity: 0 } },
        { material: { opacity: 0.45 }, duration: 1.1, stagger: 0.2 },
        0.2,
      )
      .fromTo(
        background.sparkMat,
        { opacity: 0 },
        { opacity: 0.55, duration: 1.2 },
        0.4,
      );
  }

  const rig = new HeroCameraRig(THREE, {
    camera: hero.camera,
    canvas,
    isCoarsePointer,
    reduceMotion,
  });
  const loop = new HeroAnimationLoop({ hero, rig, reduceMotion });
  loop.start();
}
