/**
 * @file features/projects/modal.js
 * @summary Accessible project modal with tabs, gallery and optional 3D viewer.
 */

import { el } from "../../shared/dom.js";
import { createLoading } from "./cards.js";
import { buildProjectDetails } from "./details.js";

/**
 * Manages the project detail modal and its 3D viewer lifecycle.
 */
export class ProjectModal {
  /**
   * @param {{ createViewer: Function, onOpen?: Function, onClose?: Function }} options Modal dependencies.
   */
  constructor(options) {
    this.createViewer = options.createViewer;
    this.onOpen = options.onOpen;
    this.onClose = options.onClose;
    this.modalEl = null;
    this.modalContent = null;
    this.activeViewer = null;
    this.requestId = 0;

    this.handleKeydown = (event) => {
      if (
        event.key === "Escape" &&
        this.modalEl &&
        this.modalEl.classList.contains("open")
      ) {
        this.close();
      }
    };
    document.addEventListener("keydown", this.handleKeydown);
  }

  /**
   * Ensures the modal shell exists in the DOM.
   * @returns {void}
   */
  ensureModal() {
    if (this.modalEl) return;
    this.modalEl = el("div", {
      class: "project-modal-overlay",
      id: "project-modal",
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "modal-title",
    });
    this.modalContent = el("div", { class: "project-modal" });
    this.modalEl.append(this.modalContent);
    this.modalEl.addEventListener("click", (event) => {
      if (event.target === this.modalEl) this.close();
    });
    document.body.append(this.modalEl);
  }

  /**
   * Invalidates a pending viewer and disposes the active one.
   * @returns {void}
   */
  disposeActiveViewer() {
    this.requestId += 1;
    if (!this.activeViewer) return;
    this.activeViewer.dispose();
    this.activeViewer = null;
  }

  /**
   * Opens the modal for a project.
   * @param {Object} project Project data.
   * @returns {void}
   */
  open(project) {
    this.ensureModal();
    this.disposeActiveViewer();
    this.modalContent.innerHTML = "";

    const closeBtn = el(
      "button",
      {
        class: "project-modal-close",
        type: "button",
        "aria-label": "Fechar",
      },
      ["✕"],
    );
    closeBtn.addEventListener("click", () => this.close());

    const title = el(
      "h2",
      { class: "project-modal-title", id: "modal-title" },
      [`Projeto ${String(project.id).padStart(2, "0")} — ${project.title}`],
    );

    const mediaWrap = el("div", { class: "project-modal-media" });
    const galleryWrap = el("div", { class: "project-modal-gallery" });
    const hasModel = !!project.model;
    const hasImages = project.images && project.images.length > 0;
    const tabbar = el("div", { class: "project-modal-tabbar" });
    let currentMainImg = null;
    let tab3d = null;
    let tabImgs = null;

    const show3D = async () => {
      this.disposeActiveViewer();
      const requestId = this.requestId;
      mediaWrap.innerHTML = "";
      galleryWrap.innerHTML = "";

      const viewerWrap = el("div", {
        class: "project-media project-media-3d project-media-3d-lg",
        "aria-label": `Modelo 3D de ${project.title}`,
      });
      viewerWrap.append(createLoading("Carregando modelo 3D..."));
      mediaWrap.append(viewerWrap);

      tabbar
        .querySelectorAll("button")
        .forEach((button) => button.classList.remove("active"));
      tab3d?.classList.add("active");

      const viewer = await this.createViewer(viewerWrap, project.model, {
        interactive: true,
        fitScale: 2.5,
      });

      if (
        requestId !== this.requestId ||
        !this.modalEl?.classList.contains("open")
      ) {
        viewer.dispose();
        return;
      }
      this.activeViewer = viewer;
    };

    const showImages = () => {
      this.disposeActiveViewer();
      mediaWrap.innerHTML = "";
      galleryWrap.innerHTML = "";
      if (!hasImages) return;

      currentMainImg = el("img", {
        src: project.images[0],
        alt: `Imagem de ${project.title} 1`,
        loading: "lazy",
        decoding: "async",
      });
      mediaWrap.append(currentMainImg);

      if (project.images.length > 1) {
        project.images.forEach((src, index) => {
          const thumb = el("img", {
            src,
            alt: `Imagem ${index + 1} de ${project.title}`,
            loading: "lazy",
            decoding: "async",
          });
          if (index === 0) thumb.classList.add("active");
          thumb.addEventListener("click", () => {
            if (currentMainImg) {
              currentMainImg.src = src;
              currentMainImg.alt = `Imagem ${index + 1} de ${project.title}`;
            }
            galleryWrap
              .querySelectorAll("img")
              .forEach((node) => node.classList.remove("active"));
            thumb.classList.add("active");
          });
          galleryWrap.append(thumb);
        });
      }

      tabbar
        .querySelectorAll("button")
        .forEach((button) => button.classList.remove("active"));
      tabImgs?.classList.add("active");
    };

    if (hasModel && hasImages) {
      tab3d = el("button", { class: "project-modal-tab", type: "button" }, [
        "Modelo 3D",
      ]);
      tab3d.addEventListener("click", show3D);
      tabImgs = el("button", { class: "project-modal-tab", type: "button" }, [
        "Imagens",
      ]);
      tabImgs.addEventListener("click", showImages);
      tabbar.append(tab3d, tabImgs);
    } else if (hasModel) {
      tab3d = el(
        "button",
        { class: "project-modal-tab active", type: "button" },
        ["Modelo 3D"],
      );
      tabbar.append(tab3d);
    } else if (hasImages) {
      tabImgs = el(
        "button",
        { class: "project-modal-tab active", type: "button" },
        ["Imagens"],
      );
      tabbar.append(tabImgs);
    }

    this.modalContent.append(closeBtn, title);
    if (hasModel || hasImages) this.modalContent.append(tabbar);
    this.modalContent.append(
      mediaWrap,
      galleryWrap,
      buildProjectDetails(project),
    );

    this.onOpen?.();
    this.modalEl.classList.add("open");
    document.body.style.overflow = "hidden";

    if (hasModel) {
      show3D();
    } else if (hasImages) {
      showImages();
    }
    closeBtn.focus();
  }

  /**
   * Closes the modal and releases its active viewer.
   * @returns {void}
   */
  close() {
    if (!this.modalEl) return;
    this.disposeActiveViewer();
    this.onClose?.();
    this.modalEl.classList.remove("open");
    document.body.style.overflow = "";
    this.modalContent.innerHTML = "";
  }

  /**
   * Removes the modal and its global listener.
   * @returns {void}
   */
  dispose() {
    this.close();
    document.removeEventListener("keydown", this.handleKeydown);
    this.modalEl?.remove();
    this.modalEl = null;
    this.modalContent = null;
  }
}
