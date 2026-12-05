/**
 * @file features/viewer/controls.js
 * @summary Creates OrbitControls and their reduced-motion synchronization.
 */

/**
 * Creates orbit controls and the reduced-motion listener.
 * @param {typeof import('three')} THREE Three.js namespace.
 * @param {*} OrbitControls OrbitControls constructor.
 * @param {*} camera Camera instance.
 * @param {HTMLElement} domElement Renderer canvas.
 * @param {boolean} interactive Whether orbit interaction is enabled.
 * @param {{ autoRotate?: boolean }} options Viewer options.
 * @returns {{controls: any, motionPreference: MediaQueryList, syncAutoRotate: () => void}}
 */
export function createControls(
  THREE,
  OrbitControls,
  camera,
  domElement,
  interactive,
  options,
) {
  const motionPreference = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.autoRotateSpeed = interactive ? 1.5 : 1.1;
  controls.enablePan = false;
  controls.enableRotate = interactive;
  controls.enableZoom = interactive;
  controls.minDistance = 2;
  controls.maxDistance = 10;

  const syncAutoRotate = () => {
    controls.autoRotate =
      options.autoRotate === undefined
        ? !motionPreference.matches
        : options.autoRotate;
  };
  motionPreference.addEventListener("change", syncAutoRotate);
  syncAutoRotate();

  return { controls, motionPreference, syncAutoRotate };
}

/**
 * Keeps the renderer and camera in sync with the container size.
 * @param {*} camera Camera instance.
 * @param {*} renderer Renderer instance.
 * @param {HTMLElement} container Viewer container.
 * @returns {ResizeObserver} Active observer.
 */
export function createResizeObserver(camera, renderer, container) {
  const width = container.clientWidth || 320;
  const height = container.clientHeight || 200;
  const resizeObserver = new ResizeObserver(() => {
    const nextWidth = container.clientWidth || width;
    const nextHeight = container.clientHeight || height;
    camera.aspect = nextWidth / nextHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(nextWidth, nextHeight);
  });
  resizeObserver.observe(container);
  return resizeObserver;
}
