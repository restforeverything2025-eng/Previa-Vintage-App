/*
=========================================================
PREVIA Gallery
Version: 1.1 (with Zoom)
Status: Development
=========================================================
*/

let isZoomed = false;

function resetZoom() {
  isZoomed = false;
  const image = document.getElementById("lightbox-image");
  if (image) {
    image.classList.remove("zoomed");
    image.style.transformOrigin = "center center";
  }
}

function updateZoomOrigin(clientX, clientY) {
  const image = document.getElementById("lightbox-image");
  const rect = image.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width) * 100;
  const y = ((clientY - rect.top) / rect.height) * 100;
  image.style.transformOrigin = `${x}% ${y}%`;
}

// Инициализация событий лупы после загрузки страницы
document.addEventListener("DOMContentLoaded", () => {
  const lightboxImg = document.getElementById("lightbox-image");
  if (!lightboxImg) return;

  // Клик или тап по фото включает/выключает лупу
  lightboxImg.addEventListener("click", (e) => {
    e.stopPropagation();
    isZoomed = !isZoomed;

    if (isZoomed) {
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
      if (!isZoomed) return;
      e.preventDefault();
      e.stopPropagation();
      const touch = e.touches[0];
      updateZoomOrigin(touch.clientX, touch.clientY);
    },
    { passive: false },
  );
});

function changeMainImage(imageSrc) {
  document.getElementById("main-product-image").src = imageSrc;
}

function openLightbox(images, index = 0) {
  resetZoom();
  currentImages = images;
  currentImageIndex = index;

  const prevButton = document.querySelector(".lightbox-prev");
  const nextButton = document.querySelector(".lightbox-next");

  if (images.length <= 1) {
    prevButton.style.display = "none";
    nextButton.style.display = "none";
  } else {
    prevButton.style.display = "";
    nextButton.style.display = "";
  }

  const lightboxEl = document.getElementById("lightbox");
  const wasOpen = getComputedStyle(lightboxEl).display !== "none";
  lightboxEl.style.display = "flex";
  document.body.style.overflow = "hidden";

  lightboxEl.addEventListener("touchstart", handleTouchStart);
  lightboxEl.addEventListener("touchend", handleTouchEnd);

  document.getElementById("lightbox-image").src =
    currentImages[currentImageIndex];

  if (!wasOpen && typeof window.notifyBackSurfaceChanged === "function") {
    window.notifyBackSurfaceChanged();
  }
}

function openCurrentImage() {
  const currentSrc = document.getElementById("main-product-image").src;

  currentImageIndex = currentImages.findIndex((image) =>
    currentSrc.includes(image),
  );

  if (currentImageIndex < 0) {
    currentImageIndex = 0;
  }

  openLightbox(currentImages, currentImageIndex);
}

function closeLightbox() {
  resetZoom();
  const lightbox = document.getElementById("lightbox");
  const wasOpen = getComputedStyle(lightbox).display !== "none";
  lightbox.style.display = "none";
  document.body.style.overflow = "";

  if (wasOpen && typeof window.notifyBackSurfaceChanged === "function") {
    window.notifyBackSurfaceChanged();
  }
}

function nextImage() {
  resetZoom();
  const image = document.getElementById("lightbox-image");

  image.classList.add("fade");

  setTimeout(() => {
    currentImageIndex++;

    if (currentImageIndex >= currentImages.length) {
      currentImageIndex = 0;
    }

    image.src = currentImages[currentImageIndex];
    image.classList.remove("fade");
  }, 120);
}

function previousImage() {
  resetZoom();
  const image = document.getElementById("lightbox-image");

  image.classList.add("fade");

  setTimeout(() => {
    currentImageIndex--;

    if (currentImageIndex < 0) {
      currentImageIndex = currentImages.length - 1;
    }

    image.src = currentImages[currentImageIndex];
    image.classList.remove("fade");
  }, 120);
}

function handleTouchStart(event) {
  if (isZoomed) return; // Не начинаем свайп, если фото приближено
  touchStartX = event.changedTouches[0].screenX;
}

function handleTouchEnd(event) {
  if (isZoomed) return; // Не листаем фото при движении пальцем в режиме лупы
  touchEndX = event.changedTouches[0].screenX;
  handleSwipe();
}

function handleSwipe() {
  const distance = touchEndX - touchStartX;

  if (Math.abs(distance) < 50) {
    return;
  }

  if (distance > 0) {
    previousImage();
  } else {
    nextImage();
  }
}
