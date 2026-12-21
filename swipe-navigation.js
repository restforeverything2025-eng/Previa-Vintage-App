(function initializeSwipeBack() {
  "use strict";

  const MIN_HORIZONTAL_DISTANCE = 64;
  const HORIZONTAL_DOMINANCE_RATIO = 1.4;
  const SYSTEM_EDGE_ZONE = 28;
  const EXCLUDED_TARGETS = [
    "input",
    "textarea",
    "select",
    "button",
    "a",
    "label",
    "[contenteditable='true']",
    "[role='button']",
    "[role='slider']",
    "[role='checkbox']",
    "[role='radio']",
    ".subcategory-menu",
    "#lightbox",
    ".close-lightbox",
    ".lightbox-prev",
    ".lightbox-next",
  ].join(",");

  let activeTouch = null;

  function isExcludedTarget(target) {
    if (!target || typeof target.closest !== "function") return true;
    if (target.closest(EXCLUDED_TARGETS)) return true;

    for (let element = target; element && element !== document.body; element = element.parentElement) {
      const overflowX = getComputedStyle(element).overflowX;
      const isHorizontallyScrollable =
        (overflowX === "auto" || overflowX === "scroll" || overflowX === "overlay") &&
        element.scrollWidth > element.clientWidth + 1;

      if (isHorizontallyScrollable) return true;
    }

    return false;
  }

  function clearTouch() {
    activeTouch = null;
  }

  function onTouchStart(event) {
    if (event.touches.length !== 1) {
      clearTouch();
      return;
    }

    const touch = event.touches[0];
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
    if (
      touch.clientX <= SYSTEM_EDGE_ZONE ||
      viewportWidth - touch.clientX <= SYSTEM_EDGE_ZONE ||
      isExcludedTarget(event.target)
    ) {
      clearTouch();
      return;
    }

    activeTouch = {
      identifier: touch.identifier,
      startX: touch.clientX,
      startY: touch.clientY,
    };
  }

  function onTouchMove(event) {
    if (!activeTouch) return;
    if (event.touches.length !== 1) {
      clearTouch();
      return;
    }

    const touch = Array.from(event.touches).find(
      candidate => candidate.identifier === activeTouch.identifier,
    );
    if (!touch) {
      clearTouch();
      return;
    }

    const deltaX = Math.abs(touch.clientX - activeTouch.startX);
    const deltaY = Math.abs(touch.clientY - activeTouch.startY);
    if (deltaY > 12 && deltaY >= deltaX) clearTouch();
  }

  function onTouchEnd(event) {
    if (!activeTouch || event.touches.length !== 0) return;

    const touch = Array.from(event.changedTouches).find(
      candidate => candidate.identifier === activeTouch.identifier,
    );
    if (!touch) return;

    const { startX, startY } = activeTouch;
    clearTouch();

    const deltaX = touch.clientX - startX;
    const deltaY = touch.clientY - startY;
    if (
      Math.abs(deltaX) < MIN_HORIZONTAL_DISTANCE ||
      Math.abs(deltaX) < Math.abs(deltaY) * HORIZONTAL_DOMINANCE_RATIO
    ) {
      return;
    }

    if (event.cancelable) event.preventDefault();
    event.stopPropagation();
    if (typeof window.handleBackButton === "function") {
      window.handleBackButton();
    }
  }

  document.addEventListener("touchstart", onTouchStart, { capture: true, passive: true });
  document.addEventListener("touchmove", onTouchMove, { capture: true, passive: true });
  document.addEventListener("touchend", onTouchEnd, { capture: true, passive: false });
  document.addEventListener("touchcancel", clearTouch, { capture: true, passive: true });
})();
