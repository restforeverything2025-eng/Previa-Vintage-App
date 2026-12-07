/* =========================================
   PREVIA Catalog Sorting — Stage 1A
========================================= */

const Sorting = (() => {
  const STORAGE_KEY = "previa_catalog_sort";
  const MODES = ["default", "date-desc", "price-asc", "price-desc"];

  let activeMode = readStoredMode();
  let draftMode = activeMode;
  let panelOpen = false;

  const SUPPORTED_CATEGORIES = new Set([
    "watches",
    "jewelry",
    "bags",
    "glasses",
    "apparel",
    "decor",
    "new"
  ]);

  function isValidMode(mode) {
    return MODES.includes(mode);
  }

  function readStoredMode() {
    try {
      const storedMode = window.localStorage.getItem(STORAGE_KEY);
      return isValidMode(storedMode) ? storedMode : "default";
    } catch (error) {
      return "default";
    }
  }

  function persistMode(mode) {
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
      return true;
    } catch (error) {
      return false;
    }
  }

  function getElements() {
    return {
      trigger: document.getElementById("catalog-sort-button"),
      overlay: document.getElementById("catalog-sort-overlay"),
      panel: document.getElementById("catalog-sort-panel"),
      options: document.getElementById("catalog-sort-options"),
      closeButton: document.getElementById("catalog-sort-close"),
      cancelButton: document.getElementById("catalog-sort-cancel"),
      applyButton: document.getElementById("catalog-sort-apply")
    };
  }

  function updateOptionState() {
    const { options } = getElements();
    if (!options) return;

    options.querySelectorAll('input[name="catalog-sort-mode"]').forEach(input => {
      input.checked = input.value === draftMode;
      input.closest(".catalog-sort-option")?.classList.toggle(
        "is-selected",
        input.checked
      );
    });
  }

  function positionPanel() {
    if (!panelOpen) return;

    const { trigger, panel } = getElements();
    if (!trigger || !panel) return;

    const triggerRect = trigger.getBoundingClientRect();
    const panelHeight = panel.getBoundingClientRect().height;
    const top = Math.max(
      12,
      Math.min(triggerRect.bottom + 10, window.innerHeight - panelHeight - 12)
    );
    const right = Math.max(12, window.innerWidth - triggerRect.right);

    panel.style.setProperty("--catalog-sort-panel-top", `${top}px`);
    panel.style.setProperty("--catalog-sort-panel-right", `${right}px`);
  }

  function openPanel() {
    const { trigger, overlay } = getElements();
    if (!trigger || !overlay || panelOpen) return false;

    draftMode = activeMode;
    panelOpen = true;
    updateOptionState();
    overlay.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    if (typeof window.notifyBackSurfaceChanged === "function") {
      window.notifyBackSurfaceChanged();
    }

    window.requestAnimationFrame(() => {
      positionPanel();
      const selectedOption = overlay.querySelector(
        'input[name="catalog-sort-mode"]:checked'
      );
      (selectedOption || getElements().panel)?.focus({ preventScroll: true });
    });

    return true;
  }

  function closePanel({ restoreFocus = true } = {}) {
    const { trigger, overlay } = getElements();
    if (!panelOpen) return false;

    panelOpen = false;
    draftMode = activeMode;

    if (overlay) overlay.hidden = true;
    if (trigger) {
      trigger.setAttribute("aria-expanded", "false");
      if (restoreFocus) trigger.focus({ preventScroll: true });
    }

    updateOptionState();
    if (typeof window.notifyBackSurfaceChanged === "function") {
      window.notifyBackSurfaceChanged();
    }
    return true;
  }

  function cancelSelection() {
    return closePanel();
  }

  function setDraftMode(mode) {
    if (!isValidMode(mode) || !panelOpen) return false;
    draftMode = mode;
    updateOptionState();
    return true;
  }

  function applySelection() {
    if (!panelOpen || !isValidMode(draftMode)) return false;

    activeMode = draftMode;
    persistMode(activeMode);
    closePanel();
    refreshCurrentList();
    return true;
  }

  function isSupportedScreen(screen) {
    if (!screen) return false;
    if (screen.type === "home" || screen.type === "favorites") return true;
    return screen.type === "category" &&
      SUPPORTED_CATEGORIES.has(screen.params?.category);
  }

  function syncButtonVisibility(screen) {
    const { trigger } = getElements();
    if (!trigger) return;

    const visible = isSupportedScreen(screen);
    trigger.hidden = !visible;

    if (!visible && panelOpen) {
      closePanel({ restoreFocus: false });
    }
  }

  function refreshCurrentList() {
    if (typeof currentScreen === "undefined" || !isSupportedScreen(currentScreen)) {
      return false;
    }

    if (currentScreen.type === "home") {
      showHomeNewProducts();
      window.scrollTo(0, 0);
      return true;
    }

    const snapshot = typeof captureCurrentScreen === "function"
      ? captureCurrentScreen()
      : JSON.parse(JSON.stringify(currentScreen));
    snapshot.scroll = {
      ...(snapshot.scroll || {}),
      windowY: 0,
      anchorProductId: null,
      anchorOffset: 0
    };

    if (typeof renderScreenSnapshot === "function") {
      renderScreenSnapshot(snapshot);
      return true;
    }

    return false;
  }

  function valueFor(product, key) {
    if (!product || product[key] === null || product[key] === undefined || product[key] === "") {
      return null;
    }

    const value = key === "dateAdded"
      ? new Date(product[key]).getTime()
      : Number(product[key]);

    return Number.isFinite(value) ? value : null;
  }

  function apply(products, mode = activeMode) {
    if (!Array.isArray(products)) return [];

    const copy = products.slice();
    if (!isValidMode(mode) || mode === "default") return copy;

    const direction = mode === "date-desc" || mode === "price-desc" ? -1 : 1;
    const key = mode === "date-desc" ? "dateAdded" : "price";

    return copy
      .map((product, index) => ({ product, index }))
      .sort((left, right) => {
        const leftValue = valueFor(left.product, key);
        const rightValue = valueFor(right.product, key);

        if (leftValue === null && rightValue === null) return left.index - right.index;
        if (leftValue === null) return 1;
        if (rightValue === null) return -1;

        const difference = (leftValue - rightValue) * direction;
        return difference || left.index - right.index;
      })
      .map(item => item.product);
  }

  function handleKeydown(event) {
    if (!panelOpen) return;

    if (event.key === "Tab") {
      const { panel } = getElements();
      if (!panel) return;

      const focusable = Array.from(panel.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      ));
      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus({ preventScroll: true });
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      }
      return;
    }

    if (event.key !== "Escape") return;

    event.preventDefault();
    event.stopPropagation();
    cancelSelection();
  }

  function initialize() {
    const { trigger, overlay, options, closeButton, cancelButton, applyButton } = getElements();
    if (!trigger || !overlay || !options || trigger.dataset.sortingBound === "true") return;

    trigger.dataset.sortingBound = "true";
    trigger.addEventListener("click", openPanel);
    closeButton?.addEventListener("click", cancelSelection);
    cancelButton?.addEventListener("click", cancelSelection);
    applyButton?.addEventListener("click", applySelection);

    options.addEventListener("change", event => {
      if (event.target.matches('input[name="catalog-sort-mode"]')) {
        setDraftMode(event.target.value);
      }
    });

    overlay.addEventListener("click", event => {
      if (event.target === overlay) cancelSelection();
    });

    window.addEventListener("keydown", handleKeydown, true);
    window.addEventListener("resize", positionPanel);
    updateOptionState();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }

  return {
    getMode: () => activeMode,
    getDraftMode: () => draftMode,
    getModes: () => MODES.slice(),
    isOpen: () => panelOpen,
    openPanel,
    closePanel,
    syncButtonVisibility,
    cancelSelection,
    setDraftMode,
    applySelection,
    apply
  };
})();
