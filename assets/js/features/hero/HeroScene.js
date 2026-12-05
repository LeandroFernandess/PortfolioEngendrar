/**
 * @file features/hero/HeroScene.js
 * @summary Owns the Three.js renderer, scene, lights, materials and composition.
 */

import { THEME_3D } from "./palette.js";
import { createMaterials } from "./materials.js";
import { createGear } from "./gear.js";
import { createLetterE, createHelmet } from "./props.js";
import { createBackground } from "./background.js";

/**
 * Builds and owns the hero scene graph.
 */
export class HeroScene {
  /**
   * @param {typeof import('three')} THREE Three.js instance.
   * @param {object} options Canvas and device profile.
   */
  constructor(THREE, { canvas, isMobile, isCoarsePointer, perfProfile }) {
    this.THREE = THREE;
    this.canvas = canvas;
    this.isMobile = isMobile;
    this.isCoarsePointer = isCoarsePointer;
    this.perfProfile = perfProfile;
    this.colors = THEME_3D.dark;
    this.hoverTargets = [];
    this.segMul = perfProfile === "low" ? 0.5 : 1;
    this.#build();
  }

  #build() {
    const THREE = this.THREE;
    const colors = this.colors;
    const canvas = this.canvas;

    this.camera = new THREE.PerspectiveCamera(
      46,
      canvas.clientWidth / canvas.clientHeight,
      0.1,
      100,
    );
    this.camera.position.set(0, 0.4, 10.5);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !this.isMobile,
      alpha: false,
      powerPreference: this.isMobile ? "default" : "high-performance",
    });
    const pixelRatioCap = this.isCoarsePointer ? 1.25 : 1.75;
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, pixelRatioCap),
    );
    this.renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    this.renderer.setClearColor(colors.bg, 1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = colors.exposure;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(colors.bg, colors.fogNear, colors.fogFar);
    this.#addLights();
    this.#addMaterials();
    this.#addComposition();
  }

  #addLights() {
    const THREE = this.THREE;
    const colors = this.colors;
    const scene = this.scene;

    this.keyLight = new THREE.DirectionalLight(
      colors.key.color,
      colors.key.intensity,
    );
    this.keyLight.position.set(5, 7, 8);
    this.keyLight.target.position.set(0, 0, 0);
    scene.add(this.keyLight);
    scene.add(this.keyLight.target);

    this.fillLight = new THREE.DirectionalLight(
      colors.fill.color,
      colors.fill.intensity,
    );
    this.fillLight.position.set(-7, 2, 4);
    scene.add(this.fillLight);

    this.rimLight = new THREE.DirectionalLight(
      colors.rim.color,
      colors.rim.intensity,
    );
    this.rimLight.position.set(-6, 3, -8);
    scene.add(this.rimLight);

    this.goldenLight = new THREE.PointLight(
      colors.golden.color,
      colors.golden.intensity,
      22,
      1.8,
    );
    this.goldenLight.position.set(3.5, 2.2, 3);
    scene.add(this.goldenLight);

    this.coldUnderLight = new THREE.PointLight(
      colors.coldUnder.color,
      colors.coldUnder.intensity,
      18,
      1.6,
    );
    this.coldUnderLight.position.set(0, -3.2, 3);
    scene.add(this.coldUnderLight);

    this.ambientLight = new THREE.AmbientLight(
      colors.ambient.color,
      colors.ambient.intensity,
    );
    scene.add(this.ambientLight);
  }

  #addMaterials() {
    Object.assign(this, createMaterials(this.THREE));
  }

  #addComposition() {
    const THREE = this.THREE;
    const segMul = this.segMul;
    const hoverTargets = this.hoverTargets;
    this.emblem = new THREE.Group();
    this.scene.add(this.emblem);

    this.gear = createGear(THREE, {
      segMul,
      graphiteMat: this.graphiteMat,
      brushedMat: this.brushedMat,
      steelMat: this.steelMat,
      hoverTargets,
      teeth: 16,
      rootRadius: 1.75,
      tipRadius: 2.35,
      depth: 0.55,
    });
    this.gear.position.set(0, 0, -0.55);
    this.emblem.add(this.gear);

    this.letter = createLetterE(THREE, this.goldMat, { segMul, hoverTargets });
    this.letter.scale.setScalar(0.82);
    this.letter.position.set(0, 0, 0.95);
    this.emblem.add(this.letter);

    this.helmet = createHelmet(THREE, {
      domeMat: this.goldMat,
      brimMat: this.steelMat,
      segMul,
      hoverTargets,
    });
    this.helmet.scale.setScalar(0.42);
    this.helmet.position.set(0, 2.5, 0.7);
    this.emblem.add(this.helmet);

    this.#addRings();
    this.background = createBackground(THREE, {
      scene: this.scene,
      colors: this.colors,
      steelMat: this.steelMat,
      segMul,
      perfProfile: this.perfProfile,
    });
    this.applyTheme(
      document.documentElement.getAttribute("data-theme") === "light"
        ? "light"
        : "dark",
    );
  }

  #addRings() {
    const THREE = this.THREE;
    const segMul = this.segMul;
    const colors = this.colors;
    this.ringAMat = new THREE.MeshStandardMaterial({
      color: colors.ring,
      metalness: 0.4,
      roughness: 0.5,
      transparent: true,
      opacity: 0.45,
    });
    this.ringA = new THREE.Mesh(
      new THREE.TorusGeometry(
        4.3,
        0.016,
        Math.max(8, Math.round(16 * segMul)),
        Math.max(40, Math.round(100 * segMul)),
      ),
      this.ringAMat,
    );
    this.ringA.rotation.set(Math.PI / 2.2, 0.3, 0);
    this.scene.add(this.ringA);

    this.ringBMat = new THREE.MeshStandardMaterial({
      color: colors.ringB,
      metalness: 0.4,
      roughness: 0.5,
      transparent: true,
      opacity: 0.4,
    });
    this.ringB = new THREE.Mesh(
      new THREE.TorusGeometry(
        5.3,
        0.012,
        Math.max(8, Math.round(16 * segMul)),
        Math.max(40, Math.round(100 * segMul)),
      ),
      this.ringBMat,
    );
    this.ringB.rotation.set(-Math.PI / 3, 0.7, 0.3);
    this.scene.add(this.ringB);
    this.rings = [this.ringA, this.ringB];
  }

  /**
   * Reapplies a palette without recreating the scene.
   * @param {'dark'|'light'} theme Target theme.
   * @returns {void}
   */
  applyTheme(theme) {
    this.colors = THEME_3D[theme] || THEME_3D.dark;
    const colors = this.colors;
    const bg = this.background;
    this.renderer.setClearColor(colors.bg, 1);
    this.renderer.toneMappingExposure = colors.exposure;
    this.scene.fog.color.setHex(colors.bg);
    this.scene.fog.near = colors.fogNear;
    this.scene.fog.far = colors.fogFar;
    bg.bgMatGrad.uniforms.top.value.setHex(colors.bg);
    bg.bgMatGrad.uniforms.bottom.value.setHex(colors.bgEnd);
    this.keyLight.color.setHex(colors.key.color);
    this.keyLight.intensity = colors.key.intensity;
    this.fillLight.color.setHex(colors.fill.color);
    this.fillLight.intensity = colors.fill.intensity;
    this.rimLight.color.setHex(colors.rim.color);
    this.rimLight.intensity = colors.rim.intensity;
    this.goldenLight.color.setHex(colors.golden.color);
    this.goldenLight.intensity = colors.golden.intensity;
    this.coldUnderLight.color.setHex(colors.coldUnder.color);
    this.coldUnderLight.intensity = colors.coldUnder.intensity;
    this.ambientLight.color.setHex(colors.ambient.color);
    this.ambientLight.intensity = colors.ambient.intensity;
    const gridMats = Array.isArray(bg.grid.material)
      ? bg.grid.material
      : [bg.grid.material];
    gridMats.forEach((material) => {
      material.color.setHex(colors.grid);
      material.opacity = theme === "light" ? 0.12 : 0.18;
    });
    bg.beamMat.color.setHex(colors.beam);
    bg.sparkMat.color.setHex(colors.spark);
    bg.sparkMat.blending =
      theme === "light"
        ? this.THREE.NormalBlending
        : this.THREE.AdditiveBlending;
    bg.sparkMat.opacity = theme === "light" ? 0.4 : 0.55;
    bg.lineMat.color.setHex(colors.line);
    this.ringAMat.color.setHex(colors.ring);
    this.ringBMat.color.setHex(colors.ringB);
  }

  /**
   * Resizes the renderer and camera after a viewport change.
   * @returns {void}
   */
  resize() {
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }
}
