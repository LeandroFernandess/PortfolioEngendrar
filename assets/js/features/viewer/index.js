/**
 * @file features/viewer/index.js
 * @summary Creates the lazy Three.js viewer used by project cards and the modal.
 */

import {
  clearLoading,
  createNoopViewer,
  disposeObject,
  showFallback,
} from "./fallback.js";
import { loadModel } from "./model-loader.js";
import { createScene } from "./scene.js";
import { createViewerLoop } from "./lifecycle.js";

/**
 * Initializes a GLB viewer in a container.
 * @param {HTMLElement} container Element that receives the canvas.
 * @param {string} modelUrl GLB URL.
 * @param {{ interactive?: boolean, autoRotate?: boolean, fitScale?: number }} [options] Viewer options.
 * @returns {Promise<{dispose: Function, pause: Function, resume: Function}>} Viewer lifecycle handle.
 */
export async function initViewer3D(container, modelUrl, options = {}) {
  const interactive = options.interactive !== false;
  const fitScale = options.fitScale || 2.5;

  let THREE, GLTFLoader, OrbitControls, DRACOLoader;
  try {
    THREE = await import("three");
    GLTFLoader = (await import("three/addons/loaders/GLTFLoader.js"))
      .GLTFLoader;
    OrbitControls = (await import("three/addons/controls/OrbitControls.js"))
      .OrbitControls;
    DRACOLoader = (await import("three/addons/loaders/DRACOLoader.js"))
      .DRACOLoader;
  } catch (err) {
    console.error("[viewer] Failed to import Three.js:", err);
    showFallback(container);
    return createNoopViewer();
  }

  const {
    scene,
    camera,
    renderer,
    controls,
    motionPreference,
    syncAutoRotate,
    resizeObserver,
  } = createScene(THREE, OrbitControls, container, interactive, options);

  const loop = createViewerLoop({
    container,
    controls,
    renderer,
    scene,
    camera,
  });
  loop.start();

  const viewer = {
    dispose,
    pause,
    resume,
  };

  const loader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath("https://www.gstatic.com/draco/v1/decoders/");
  loader.setDRACOLoader(dracoLoader);

  try {
    const model = await loadModel(loader, THREE, modelUrl, fitScale, container);
    if (loop.isDisposed()) {
      disposeObject(model);
      return viewer;
    }
    scene.add(model);
    clearLoading(container);
    return viewer;
  } catch (err) {
    if (!loop.isDisposed()) {
      console.error("[viewer] Failed to load GLB model:", err);
      showFallback(container);
    }
    dispose();
    return createNoopViewer();
  }

  function pause() {
    loop.pause();
  }

  function resume() {
    loop.resume();
  }

  function dispose() {
    if (loop.isDisposed()) return;
    loop.dispose();
    resizeObserver.disconnect();
    motionPreference.removeEventListener("change", syncAutoRotate);
    dracoLoader.dispose();
    disposeObject(scene);
  }
}
