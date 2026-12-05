/**
 * @file features/hero/HeroCameraRig.js
 * @summary Pointer-driven camera parallax and hover raycasting for the hero.
 */

import { SPEEDS } from "./palette.js";

/**
 * Owns pointer state and camera motion for the hero scene.
 */
export class HeroCameraRig {
  /**
   * @param {typeof import('three')} THREE Three.js instance.
   * @param {object} options Camera, canvas and device flags.
   */
  constructor(THREE, { camera, canvas, isCoarsePointer, reduceMotion }) {
    this.THREE = THREE;
    this.camera = camera;
    this.canvas = canvas;
    this.isCoarsePointer = isCoarsePointer;
    this.reduceMotion = reduceMotion;
    this.mouseX = 0;
    this.mouseY = 0;
    this.camX = 0;
    this.camY = 0.4;
    this.camBaseZ = 10.5;
    this.pointerInside = false;
    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this.#bind();
  }

  #bind() {
    if (!this.reduceMotion) {
      window.addEventListener(
        "pointermove",
        (event) => {
          this.mouseX = (event.clientX / window.innerWidth) * 2 - 1;
          this.mouseY = (event.clientY / window.innerHeight) * 2 - 1;
        },
        { passive: true },
      );
    }

    if (this.reduceMotion || this.isCoarsePointer) return;
    this.canvas.addEventListener("pointermove", (event) => {
      this.ndc.x = (event.clientX / window.innerWidth) * 2 - 1;
      this.ndc.y = -(event.clientY / window.innerHeight) * 2 + 1;
    });
    this.canvas.addEventListener("pointerenter", () => {
      this.pointerInside = true;
    });
    this.canvas.addEventListener("pointerleave", () => {
      this.pointerInside = false;
    });
  }

  /**
   * Updates the camera parallax and returns the current hover target.
   * @param {number} t Elapsed seconds.
   * @param {THREE.Object3D[]} hoverTargets Objects eligible for hover.
   * @returns {number} Hover target 0 or 1.
   */
  update(t, hoverTargets) {
    if (this.reduceMotion) return 0;
    this.camX += (this.mouseX * 1.4 - this.camX) * SPEEDS.parallax;
    this.camY += (0.4 - this.mouseY * 0.7 - this.camY) * SPEEDS.parallax;
    this.camera.position.x = this.camX;
    this.camera.position.y = this.camY;
    this.camera.position.z = this.camBaseZ + Math.sin(t * 0.2) * 0.2;
    this.camera.lookAt(0, 0, 0);

    if (!this.pointerInside || this.isCoarsePointer) return 0;
    this.raycaster.setFromCamera(this.ndc, this.camera);
    return this.raycaster.intersectObjects(hoverTargets, false).length > 0
      ? 1
      : 0;
  }
}
