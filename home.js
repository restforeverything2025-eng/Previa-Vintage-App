/*
=========================================================
PREVIA Home
Version: 1.0
Status: Development
=========================================================
*/

function updateCounters() {
  const titles = {
    "watches-count": "WATCHES",
    "jewelry-count": "JEWELRY",
    "new-count": "NEW",
  };

  Object.entries(titles).forEach(([id, label]) => {
    const titleEl = document.querySelector(`#${id} .category-title`);
    if (titleEl) {
      titleEl.textContent = label;
    }
  });
}

function getHomeProducts(list, limit = 12) {
  const available = list.filter((p) => p.status !== "sold").reverse();

  // 1. Ручной выбор: отмеченные галочкой featuredHome
  const featured = available.filter((p) => p.featuredHome === true);
  const selectedIds = new Set(featured.map((p) => p.id));

  // 2. Автомикс для оставшихся мест (по 1 из каждой категории по кругу)
  const rest = available.filter((p) => !selectedIds.has(p.id));
  const buckets = new Map();
  rest.forEach((product) => {
    const key = String(product.category || "OTHER").trim();
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(product);
  });

  const mixed = [];
  let added = true;
  while (featured.length + mixed.length < limit && added) {
    added = false;
    buckets.forEach((items) => {
      if (featured.length + mixed.length < limit && items.length > 0) {
        mixed.push(items.shift());
        added = true;
      }
    });
  }

  return [...featured, ...mixed].slice(0, limit);
}

function showHomeNewProducts() {
  currentCategory = goHome;

  const container = document.getElementById("home-new-products");

  const latestProducts = Sorting.apply(getHomeProducts(products, 12));

  let html = `
        <h2 class="home-section-title">
            Recent Discoveries
        </h2>

        <div class="products-grid">
    `;

  latestProducts.forEach((product) => {
    html += renderProductCard(product, "home", true);
  });

  html += `
        </div>

        <section class="links-hub">

            <div class="links-hub-divider"></div>

            <div class="links-hub-title">
                FOLLOW
            </div>

                <div class="social-links">

    <a
        class="instagram-link"
        href="https://www.instagram.com/previa.vintage?igsh=Y3VocjhkaGkxNmty"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram"
    >
        ${Icons.getInstagram()}
    </a>

    <a
        class="instagram-link"
        href="https://www.threads.com/@previa.vintage"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Threads"
    >
        ${Icons.getThreads()}
    </a>

</div>

            <div class="links-pages">

    <a
        href="#"
        onclick="showAbout(); return false;"
    >
        About Us
    </a>

    <span>•</span>

    <a
        href="#"
        onclick="showDelivery(); return false;"
    >
        Delivery & Payment
    </a>

    <span>•</span>

    <a
        href="#"
        onclick="showSearchService(); return false;"
    >
        Search Service
    </a>

</div>

                       <div class="gold-divider"></div>

           <div class="website-link">
               <a
                   href="https://previa-vintage.shop/"
                   target="_blank"
                   rel="noopener noreferrer"
               >
                   previa-vintage.shop ↗
               </a>
           </div>

           <div class="gold-divider"></div>

           <div class="creator-signature">
               Created with care by UriiUS
           </div>

        </section>
    `;

  container.innerHTML = html;
}

function updateCategoriesScrollFade() {
  const categories = document.getElementById("categories");
  if (!categories) return;

  const maxScroll = categories.scrollWidth - categories.clientWidth;
  categories.classList.toggle("fade-left", categories.scrollLeft > 4);
  categories.classList.toggle("fade-right", maxScroll > 4 && categories.scrollLeft < maxScroll - 4);
}

function initializeCategoriesWheelScroll() {
  const categories = document.getElementById("categories");
  if (!categories || categories.dataset.scrollBound) return;

  categories.dataset.scrollBound = "true";

  categories.addEventListener(
    "wheel",
    (event) => {
      const canScrollX = categories.scrollWidth > categories.clientWidth + 1;
      if (!canScrollX) return;

      if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
        event.preventDefault();
        categories.scrollBy({
          left: event.deltaY * 4,
          behavior: "auto",
        });
      }
    },
    { passive: false },
  );

  categories.addEventListener("scroll", updateCategoriesScrollFade, { passive: true });
  window.addEventListener("resize", updateCategoriesScrollFade);

  // Первичный расчёт после отрисовки
  requestAnimationFrame(updateCategoriesScrollFade);
}

function goHome(options = {}) {
  if (options.restore) {
    currentScreen = cloneScreen(options.screen || {
      type: "home",
      params: {},
      scroll: {}
    });
    currentView = "home";
    syncUrlForScreen(currentScreen);
  } else {
    resetSubcategoryScroll();
    resetNavigationToHome();
  }

  currentCategory = null;

  if (!options.restore) {
    scrollToCatalog();
  }

  document.getElementById("categories").style.display = "";

  document.getElementById("search-container").style.display = "block";

  document.getElementById("searchInput").value = "";

  document.getElementById("content").innerHTML = "";

  document.getElementById("categories").scrollTo({
    left: 0,
    behavior: "smooth",
  });

  showHomeNewProducts();
}

function initializeHome() {
  updateCounters();

  showHomeNewProducts();

  initializeCategoriesWheelScroll();
}

function showAbout() {
  const modal = document.getElementById("about-modal");

  if (modal) {
    const wasOpen = !modal.classList.contains("hidden");
    modal.classList.remove("hidden");
    if (!wasOpen && typeof window.notifyBackSurfaceChanged === "function") {
      window.notifyBackSurfaceChanged();
    }
  }
}

function closeAbout() {
  const modal = document.getElementById("about-modal");

  if (modal) {
    const wasOpen = !modal.classList.contains("hidden");
    modal.classList.add("hidden");
    if (wasOpen && typeof window.notifyBackSurfaceChanged === "function") {
      window.notifyBackSurfaceChanged();
    }
  }
}

function showDelivery(options = {}) {
  const modal = document.getElementById("delivery-modal");

  if (modal) {
    const wasOpen = !modal.classList.contains("hidden");

    modal.classList.toggle(
      "delivery-modal-over-order",
      options.aboveOrder === true
    );

    modal.classList.remove("hidden");

    if (!wasOpen && typeof window.notifyBackSurfaceChanged === "function") {
      window.notifyBackSurfaceChanged();
    }
  }
}

function closeDelivery() {
  const modal = document.getElementById("delivery-modal");

  if (modal) {
    const wasOpen = !modal.classList.contains("hidden");

    modal.classList.add("hidden");
    modal.classList.remove("delivery-modal-over-order");

    if (wasOpen && typeof window.notifyBackSurfaceChanged === "function") {
      window.notifyBackSurfaceChanged();
    }
  }
}

function showSearchService() {
  const modal = document.getElementById("search-service-modal");

  if (modal) {
    const wasOpen = !modal.classList.contains("hidden");
    modal.classList.remove("hidden");
    if (!wasOpen && typeof window.notifyBackSurfaceChanged === "function") {
      window.notifyBackSurfaceChanged();
    }
  }
}

function closeSearchService() {
  const modal = document.getElementById("search-service-modal");

  if (modal) {
    const wasOpen = !modal.classList.contains("hidden");
    modal.classList.add("hidden");
    if (wasOpen && typeof window.notifyBackSurfaceChanged === "function") {
      window.notifyBackSurfaceChanged();
    }
  }
}
