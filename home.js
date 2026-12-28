/*
=========================================================
PREVIA Home
Version: 1.0
Status: Development
=========================================================
*/

function updateCounters() {
  document.getElementById("watches-count").innerHTML = `
    <div class="category-title">WATCHES</div>
    `;

  document.getElementById("jewelry-count").innerHTML = `
    <div class="category-title">JEWELRY</div>
    `;

  document.getElementById("new-count").innerHTML = `

    <div class="category-title">NEW</div>
`;
}

function showHomeNewProducts() {
  currentCategory = goHome;

  const container = document.getElementById("home-new-products");

  const latestProducts = Sorting.apply(products.filter(p => p.status !== "sold").slice(-12).reverse());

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
