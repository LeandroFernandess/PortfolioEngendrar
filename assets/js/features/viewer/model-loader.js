/**
 * @file features/viewer/model-loader.js
 * @summary Loads, centers and scales a GLB model for the viewer.
 */

import { updateLoadingText } from "./fallback.js";

/**
 * Loads a GLB, centers it and applies the requested fit scale.
 * @param {*} loader GLTFLoader instance.
 * @param {*} THREE Three.js namespace.
 * @param {string} modelUrl Model URL.
 * @param {number} fitScale Target fit scale.
 * @param {HTMLElement} container Viewer container.
 * @returns {Promise<any>} Loaded scene object.
 */
export function loadModel(loader, THREE, modelUrl, fitScale, container) {
  return new Promise((resolve, reject) => {
    loader.load(
      modelUrl,
      (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = fitScale / maxDim;
        model.scale.setScalar(scale);
        model.position.sub(center.multiplyScalar(scale));
        resolve(model);
      },
      (progress) => {
        if (progress.total) {
          const percent = Math.round((progress.loaded / progress.total) * 100);
          updateLoadingText(container, `Carregando modelo 3D... ${percent}%`);
        }
      },
      reject,
    );
  });
}
