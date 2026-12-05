/**
 * @file features/hero/materials.js
 * @summary Small Three.js material helpers used by the hero scene.
 */

import { MAT_COLORS } from "./palette.js";

/**
 * Creates the fixed metal materials used by the hero parts.
 * @param {typeof import('three')} THREE Three.js instance.
 * @returns {object} Material set.
 */
export function createMaterials(THREE) {
  return {
    brushedMat: new THREE.MeshPhysicalMaterial({
      color: MAT_COLORS.brushed,
      metalness: 1.0,
      roughness: 0.32,
      clearcoat: 0.35,
      clearcoatRoughness: 0.4,
    }),
    graphiteMat: new THREE.MeshPhysicalMaterial({
      color: MAT_COLORS.graphite,
      metalness: 0.9,
      roughness: 0.55,
      clearcoat: 0.2,
      clearcoatRoughness: 0.6,
    }),
    steelMat: new THREE.MeshPhysicalMaterial({
      color: MAT_COLORS.steel,
      metalness: 0.85,
      roughness: 0.5,
      clearcoat: 0.3,
      clearcoatRoughness: 0.5,
    }),
    goldMat: new THREE.MeshPhysicalMaterial({
      color: MAT_COLORS.agedGold,
      metalness: 1.0,
      roughness: 0.22,
      clearcoat: 0.6,
      clearcoatRoughness: 0.28,
      emissive: new THREE.Color(MAT_COLORS.warm),
      emissiveIntensity: 0.0,
    }),
    accentMat: new THREE.MeshPhysicalMaterial({
      color: MAT_COLORS.accent,
      metalness: 0.6,
      roughness: 0.35,
      clearcoat: 0.5,
      clearcoatRoughness: 0.25,
      emissive: new THREE.Color(MAT_COLORS.accent),
      emissiveIntensity: 0.04,
    }),
  };
}

/**
 * Creates a vertical gradient material using a basic shader.
 * @param {typeof import('three')} THREE Three.js instance.
 * @param {number} colorTop Top color.
 * @param {number} colorBottom Bottom color.
 * @returns {THREE.ShaderMaterial} Gradient material.
 */
export function makeGradientMaterial(THREE, colorTop, colorBottom) {
  return new THREE.ShaderMaterial({
    uniforms: {
      top: { value: new THREE.Color(colorTop) },
      bottom: { value: new THREE.Color(colorBottom) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 top;
      uniform vec3 bottom;
      varying vec2 vUv;
      void main() {
        vec3 c = mix(bottom, top, clamp(vUv.y, 0.0, 1.0));
        gl_FragColor = vec4(c, 1.0);
      }
    `,
    depthWrite: false,
  });
}

/**
 * Sets opacity on a Three.js object, including GridHelper materials.
 * @param {THREE.Object3D} obj Object.
 * @param {number} op Opacity 0..1.
 * @returns {void}
 */
export function setOpacity(obj, op) {
  obj.traverse((child) => {
    if (!child.material) return;
    child.material.transparent = true;
    child.material.opacity = op;
  });
}
