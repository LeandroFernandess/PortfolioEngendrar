/**
 * @file features/viewer/lifecycle.js
 * @summary Owns the viewer's visibility-aware render loop and teardown.
 */

/**
 * Creates the render loop, pause/resume controls and disposal.
 * @param {object} options Viewer resources.
 * @returns {object} Lifecycle handle.
 */
export function createViewerLoop({
  container,
  controls,
  renderer,
  scene,
  camera,
}) {
  let disposed = false;
  let rafId = 0;
  let isVisible = true;

  const visibilityObserver = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.01 },
  );
  visibilityObserver.observe(container);

  function animate() {
    rafId = requestAnimationFrame(animate);
    if (disposed || !isVisible) return;
    controls.update();
    renderer.render(scene, camera);
  }

  return {
    /**
     * Starts the render loop.
     * @returns {void}
     */
    start() {
      animate();
    },
    /**
     * Pauses rendering without disposing resources.
     * @returns {void}
     */
    pause() {
      isVisible = false;
    },
    /**
     * Resumes rendering after a pause.
     * @returns {void}
     */
    resume() {
      isVisible = true;
    },
    /**
     * Returns whether the loop was disposed.
     * @returns {boolean} Disposed state.
     */
    isDisposed() {
      return disposed;
    },
    /**
     * Stops the loop and releases controls and renderer resources.
     * @returns {void}
     */
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(rafId);
      visibilityObserver.disconnect();
      controls.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
