/**
 * @file features/hero/HeroAnimationLoop.js
 * @summary Runs the hero render loop, floating motion, hover response and resize.
 */

import { SPEEDS, FLOAT } from "./palette.js";

/**
 * Owns the animation frame loop and visibility lifecycle.
 */
export class HeroAnimationLoop {
  /**
   * @param {object} options Scene, rig and motion preferences.
   */
  constructor({ hero, rig, reduceMotion }) {
    this.hero = hero;
    this.rig = rig;
    this.reduceMotion = reduceMotion;
    this.THREE = hero.THREE;
    this.clock = new this.THREE.Clock();
    this.isVisible = true;
    this.hoverTarget = 0;
    this.hoverCurrent = 0;
    this.running = false;
    this.#observeVisibility();
    window.addEventListener("resize", () => this.hero.resize());
  }

  #observeVisibility() {
    this.io = new IntersectionObserver(
      (entries) => {
        this.isVisible = entries[0].isIntersecting;
      },
      { threshold: 0.05 },
    );
    this.io.observe(this.hero.canvas);
  }

  /**
   * Starts the animation loop once.
   * @returns {void}
   */
  start() {
    if (this.running) return;
    this.running = true;
    this.#animate();
  }

  #animate() {
    if (!this.running) return;
    requestAnimationFrame(() => this.#animate());
    if (!this.isVisible) return;

    const hero = this.hero;
    const t = this.clock.getElapsedTime();
    const position = /** @type {THREE.BufferAttribute} */ (
      hero.background.sparkGeom.getAttribute("position")
    );
    const arr = position.array;

    if (!this.reduceMotion) {
      hero.gear.rotation.z += SPEEDS.gear;
      hero.letter.position.y = Math.sin(t * FLOAT.eFreq) * FLOAT.eAmp;
      hero.helmet.position.y =
        2.5 + Math.sin(t * FLOAT.helmetFreq) * FLOAT.helmetAmp;
      hero.ringA.rotation.z += SPEEDS.ringA;
      hero.ringB.rotation.z += SPEEDS.ringB;

      for (let i = 0; i < hero.background.sparkCount; i++) {
        arr[i * 3 + 1] += hero.background.sparkVel[i];
        if (arr[i * 3 + 1] > 4) arr[i * 3 + 1] = -4;
      }
      position.needsUpdate = true;

      this.hoverTarget = this.rig.update(t, hero.hoverTargets);
    }

    this.hoverCurrent += (this.hoverTarget - this.hoverCurrent) * 0.06;
    const h = this.hoverCurrent;
    hero.emblem.scale.setScalar(1 + h * 0.04);
    hero.goldenLight.intensity = hero.colors.golden.intensity + h * 2.2;
    hero.accentMat.emissiveIntensity = 0.04 + h * 0.22;
    hero.goldMat.emissiveIntensity = h * 0.18;
    hero.renderer.render(hero.scene, hero.camera);
  }
}
