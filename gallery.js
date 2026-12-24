/*
=========================================================
PREVIA Gallery
Version: 1.4 (Validated index + Safe swipe + Click guard + Preload + Zoom)
Status: Development
=========================================================
*/

let isZoomed = false;
let isSwiping = false;
let swipeStartX = 0;
let swipeStartY = 0;
let lightboxTransitionId = 0;
let suppressNextClickUntil = 0;

const preloadedImages = new Map();
const LIGHTBOX_FADE_MS = 220;
const MIN_SWIPE_DISTANCE = 50;
const SWIPE_HORIZONTAL_RATIO = 1.2;
const SWIPE_CLICK_SUPPRESS_MS = 350;
const SWIPE_EXCLUDED_CONTROLS = ".close-lightbox, .lightbox-prev, .lightbox-next";

function normalizeImageIndex(index, length) {
  if (!Number.isFinite(length) || length <= 0) return 0;
  const parsed = Number(index);
  if (!Number.isInteger(parsed)) return 0;
  if (parsed < 0) return 0;
  if (parsed >= length) return length - 1;
  return parsed;
}

function resetZoom() {
  isZoomed = false;
  isSwiping = false;
  const image = document.getElementById("lightbox-image");
  if (image) {
    image.classList.remove("zoomed");
    image.style.transformOrigin = "center center";
  }
}

function updateZoomOrigin(clientX, clientY) {
  const image = document.getElementById("lightbox-image");
  if (!image) return;
  const rect = image.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const x = ((clientX - rect.left) / rect.width) * 100;
  const y = ((clientY - rect.top) / rect.height) * 100;
  image.style.transformOrigin = `${x}% ${y}%`;
}

function preloadImage(src) {
  if (!src) return Promise.resolve();
  if (preloadedImages.has(src)) {
    return preloadedImages.get(src);
  }

  const promise = new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.src = src;

    if (typeof img.decode === "function") {
      img.decode().then(resolve).catch(() => {
        if (img.complete) {
          resolve();
        } else {
          img.onload = resolve;
          img.onerror = resolve;
        }
      });
    } else if (img.complete) {
      resolve();
    } else {
      img.onload = resolve;
      img.onerror = resolve;
    }
  });

  preloadedImages.set(src, promise);
  return promise;
}

function preloadAdjacentImages(images, index) {
  if (!Array.isArray(images) || images.length <= 1) return;
  const safeIndex = normalizeImageIndex(index, images.length);
  const nextIndex = (safeIndex + 1) % images.length;
  const prevIndex = (safeIndex - 1 + images.length) % images.length;
  preloadImage(images[nextIndex]);
  preloadImage(images[prevIndex]);
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function clearTransitionClasses(image) {
  if (!image) return;
  image.classList.remove(
    "fade",
    "slide-out-left",
    "slide-out-right",
    "slide-in-left",
    "slide-in-right",
  );
}

function revealLightboxImage(image, src, token, inClass = null) {
  if (token !== lightboxTransitionId || !image || !src) return;

  if (!inClass) {
    image.src = src;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (token !== lightboxTransitionId) return;
        clearTransitionClasses(image);
      });
    });
    return;
  }

  image.style.transition = "none";
  image.src = src;
  clearTransitionClasses(image);
  image.classList.add(inClass);
  void image.offsetWidth;
  image.style.transition = "";

  requestAnimationFrame(() => {
    if (token !== lightboxTransitionId) return;
    image.classList.remove(inClass);
  });
}

// Инициализация событий лупы и свайпа один раз после загрузки страницы
document.addEventListener("DOMContentLoaded", () => {
  const lightboxEl = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-image");

  if (lightboxEl) {
    lightboxEl.addEventListener("touchstart", handleTouchStart, { passive: true });
    lightboxEl.addEventListener("touchend", handleTouchEnd, { passive: true });
    lightboxEl.addEventListener("touchcancel", resetSwipeState, { passive: true });
  }

  if (!lightboxImg) return;

  // Клик или тап по фото включает/выключает лупу
  lightboxImg.addEventListener("click", (e) => {
    e.stopPropagation();

    if (Date.now() < suppressNextClickUntil) {
      suppressNextClickUntil = 0;
      return;
    }

    isZoomed = !isZoomed;

    if (isZoomed) {
      isSwiping = false;
      updateZoomOrigin(e.clientX, e.clientY);
      lightboxImg.classList.add("zoomed");
    } else {
      resetZoom();
    }
  });

  // Перемещение лупы мышкой на ПК
  lightboxImg.addEventListener("mousemove", (e) => {
    if (!isZoomed) return;
    updateZoomOrigin(e.clientX, e.clientY);
  });

  // Перемещение лупы пальцем на смартфоне и в Telegram
  lightboxImg.addEventListener(
    "touchmove",
    (e) => {
      if (!isZoomed || !e.touches || !e.touches.length) return;
      e.preventDefault();
      e.stopPropagation();
      const touch = e.touches[0];
      updateZoomOrigin(touch.clientX, touch.clientY);
    },
    { passive: false },
  );
});

function changeMainImage(imageSrc) {
  const mainImg = document.getElementById("main-product-image");
  if (mainImg && imageSrc) {
    mainImg.src = imageSrc;
  }
}

function openLightbox(images, index = 0) {
  if (!Array.isArray(images) || images.length === 0) return;

  resetZoom();
  const token = ++lightboxTransitionId;
  currentImages = images;
  currentImageIndex = normalizeImageIndex(index, images.length);

  const prevButton = document.querySelector(".lightbox-prev");
  const nextButton = document.querySelector(".lightbox-next");

  if (prevButton && nextButton) {
    if (images.length <= 1) {
      prevButton.style.display = "none";
      nextButton.style.display = "none";
    } else {
      prevButton.style.display = "";
      nextButton.style.display = "";
    }
  }

  const lightboxEl = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-image");
  if (!lightboxEl || !lightboxImg) return;

  const wasOpen = getComputedStyle(lightboxEl).display !== "none";
  const targetSrc = currentImages[currentImageIndex];
  if (!targetSrc) return;

  // Скрываем перед показом, чтобы не мелькало предыдущее фото
  lightboxImg.classList.add("fade");
  lightboxEl.style.display = "flex";
  document.body.style.overflow = "hidden";

  preloadImage(targetSrc).then(() => {
    revealLightboxImage(lightboxImg, targetSrc, token);
  });
  preloadAdjacentImages(currentImages, currentImageIndex);

  if (!wasOpen && typeof window.notifyBackSurfaceChanged === "function") {
    window.notifyBackSurfaceChanged();
  }
}

function openCurrentImage() {
  if (!Array.isArray(currentImages) || currentImages.length === 0) return;

  const mainImg = document.getElementById("main-product-image");
  const currentSrc = mainImg ? mainImg.src : "";

  const foundIndex = currentImages.findIndex((image) =>
    currentSrc.includes(image),
  );
  currentImageIndex = normalizeImageIndex(foundIndex, currentImages.length);

  openLightbox(currentImages, currentImageIndex);
}

function closeLightbox() {
  resetZoom();
  lightboxTransitionId++;

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-image");
  if (!lightbox) return;

  const wasOpen = getComputedStyle(lightbox).display !== "none";
  lightbox.style.display = "none";
  document.body.style.overflow = "";

  if (lightboxImg) {
    lightboxImg.classList.add("fade");
    lightboxImg.removeAttribute("src");
  }

  if (wasOpen && typeof window.notifyBackSurfaceChanged === "function") {
    window.notifyBackSurfaceChanged();
  }
}

function switchLightboxImage(step) {
  if (!Array.isArray(currentImages) || currentImages.length <= 1) return;

  resetZoom();
  const image = document.getElementById("lightbox-image");
  if (!image) return;

  const token = ++lightboxTransitionId;
  const safeCurrent = normalizeImageIndex(currentImageIndex, currentImages.length);
  currentImageIndex =
    (safeCurrent + step + currentImages.length) % currentImages.length;

  const targetSrc = currentImages[currentImageIndex];
  if (!targetSrc) return;

  const isNext = step > 0;
  const outClass = isNext ? "slide-out-left" : "slide-out-right";
  const inClass = isNext ? "slide-in-right" : "slide-in-left";

  preloadAdjacentImages(currentImages, currentImageIndex);
  clearTransitionClasses(image);
  image.classList.add(outClass);

  if (typeof TelegramBridge !== "undefined" && typeof TelegramBridge.haptic === "function") {
      TelegramBridge.haptic("selection");
  }

  Promise.all([wait(LIGHTBOX_FADE_MS), preloadImage(targetSrc)]).then(() => {
    revealLightboxImage(image, targetSrc, token, inClass);
  });
}

function nextImage() {
  switchLightboxImage(1);
}

function previousImage() {
  switchLightboxImage(-1);
}

function resetSwipeState() {
  isSwiping = false;
}

function handleTouchStart(event) {
  if (
    isZoomed ||
    !Array.isArray(currentImages) ||
    currentImages.length <= 1 ||
    !event.touches ||
    event.touches.length !== 1 ||
    (event.target &&
      typeof event.target.closest === "function" &&
      event.target.closest(SWIPE_EXCLUDED_CONTROLS))
  ) {
    resetSwipeState();
    return;
  }

  isSwiping = true;
  swipeStartX = event.touches[0].screenX;
  swipeStartY = event.touches[0].screenY;
}

function handleTouchEnd(event) {
  if (!isSwiping || isZoomed || !event.changedTouches || !event.changedTouches.length) {
    resetSwipeState();
    return;
  }

  const endX = event.changedTouches[0].screenX;
  const endY = event.changedTouches[0].screenY;
  const deltaX = endX - swipeStartX;
  const deltaY = endY - swipeStartY;
  resetSwipeState();

  if (
    Math.abs(deltaX) < MIN_SWIPE_DISTANCE ||
    Math.abs(deltaX) <= Math.abs(deltaY) * SWIPE_HORIZONTAL_RATIO
  ) {
    return;
  }

  suppressNextClickUntil = Date.now() + SWIPE_CLICK_SUPPRESS_MS;

  if (deltaX > 0) {
    previousImage();
  } else {
    nextImage();
  }
}
