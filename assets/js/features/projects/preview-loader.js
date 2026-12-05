/**
 * @file features/projects/preview-loader.js
 * @summary Queues and manages lazy 3D previews for project cards.
 */

/**
 * Loads card viewers only when they enter the viewport, with bounded concurrency.
 */
export class ProjectPreviewLoader {
  /**
   * @param {(container: HTMLElement, modelUrl: string, options: Object) => Promise<any>} createViewer Viewer factory.
   * @param {{ root?: ParentNode, concurrency?: number }} [options] Loader options.
   */
  constructor(createViewer, options = {}) {
    this.createViewer = createViewer;
    this.root = options.root || document;
    this.concurrency = options.concurrency || 2;
    this.observer = null;
    this.activeLoads = 0;
    this.pendingLoads = [];
    this.paused = false;
  }

  /**
   * Observes project cards that contain a 3D model.
   * @param {ParentNode} [root] Root to scan; defaults to the configured root.
   * @returns {void}
   */
  observe(root = this.root) {
    this.root = root;
    const mediaNodes = Array.from(root.querySelectorAll("[data-card-model]"));
    if (mediaNodes.length === 0) return;

    this.observer?.disconnect();
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const mediaEl = /** @type {HTMLElement} */ (entry.target);
          this.enqueue(mediaEl);
          this.observer.unobserve(mediaEl);
        });
      },
      { rootMargin: "160px 0px", threshold: 0.05 },
    );

    mediaNodes.forEach((node) => this.observer.observe(node));
  }

  /**
   * Adds a card to the loading queue.
   * @param {HTMLElement} mediaEl Card media element.
   * @returns {void}
   */
  enqueue(mediaEl) {
    if (!mediaEl || mediaEl.dataset.viewerStatus) return;
    mediaEl.dataset.viewerStatus = "queued";
    this.pendingLoads.push(mediaEl);
    this.flush();
  }

  /**
   * Starts queued loads up to the configured concurrency limit.
   * @returns {void}
   */
  flush() {
    while (
      this.activeLoads < this.concurrency &&
      this.pendingLoads.length > 0
    ) {
      const mediaEl = this.pendingLoads.shift();
      if (!mediaEl || mediaEl.dataset.viewerStatus === "loaded") continue;
      this.activeLoads += 1;
      mediaEl.dataset.viewerStatus = "loading";

      this.createViewer(mediaEl, mediaEl.dataset.cardModel, {
        interactive: false,
        fitScale: 2.15,
      })
        .then((viewer) => {
          mediaEl._viewer = viewer;
          mediaEl.dataset.viewerStatus = "loaded";
          if (this.paused) viewer.pause();
        })
        .catch(() => {
          mediaEl.dataset.viewerStatus = "failed";
        })
        .finally(() => {
          this.activeLoads -= 1;
          this.flush();
        });
    }
  }

  /**
   * Pauses or resumes every loaded card viewer.
   * @param {boolean} paused Whether viewers should pause.
   * @returns {void}
   */
  setPaused(paused) {
    this.paused = paused;
    this.root.querySelectorAll("[data-card-model]").forEach((node) => {
      const viewer = node._viewer;
      if (!viewer) return;
      if (paused) viewer.pause();
      else viewer.resume();
    });
  }

  /**
   * Pauses all card viewers, including loads that finish later.
   * @returns {void}
   */
  pauseAll() {
    this.setPaused(true);
  }

  /**
   * Resumes all card viewers.
   * @returns {void}
   */
  resumeAll() {
    this.setPaused(false);
  }

  /**
   * Disconnects the observer and disposes loaded card viewers.
   * @returns {void}
   */
  dispose() {
    this.observer?.disconnect();
    this.observer = null;
    this.pendingLoads.length = 0;
    this.root.querySelectorAll("[data-card-model]").forEach((node) => {
      node._viewer?.dispose();
      delete node._viewer;
    });
  }
}
