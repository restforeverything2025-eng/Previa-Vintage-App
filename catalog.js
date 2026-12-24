/*
=========================================================
PREVIA Catalog
Version: 1.0
Status: Development
=========================================================
*/

/* =========================================
   Subcategory Scroll State
========================================= */

let subcategoryScroll = {
  watches: 0,
  jewelry: 0,
  bags: 0,
  glasses: 0,
  apparel: 0,
  decor: 0,
};

function saveSubcategoryScroll(type) {
  const menu = document.querySelector(".subcategory-menu");
  if (!menu) return;
  subcategoryScroll[type] = menu.scrollLeft;
}

function restoreSubcategoryScroll(type) {
  requestAnimationFrame(() => {
    const menu = document.querySelector(".subcategory-menu");
    if (!menu) return;

    menu.scrollLeft = subcategoryScroll[type] || 0;

    if (!menu.dataset.scrollBound) {
      menu.dataset.scrollBound = "true";

      menu.addEventListener("scroll", () => {
        subcategoryScroll[type] = menu.scrollLeft;
      });

      menu.addEventListener(
        "wheel",
        (event) => {
          if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
            event.preventDefault();
            menu.scrollLeft += event.deltaY;
          }
        },
        { passive: false },
      );
    }
  });
}

function resetSubcategoryScroll() {
  subcategoryScroll.watches = 0;
  subcategoryScroll.jewelry = 0;
  subcategoryScroll.bags = 0;
  subcategoryScroll.glasses = 0;
  subcategoryScroll.apparel = 0;
  subcategoryScroll.decor = 0;
}

function isNewProduct(product) {
  const addedDate = new Date(product.dateAdded);

  const today = new Date();

  const diffDays = (today - addedDate) / (1000 * 60 * 60 * 24);

  return diffDays <= 7;
}

function showJewelry(brand = "ALL", navigationMode = "auto") {
  beginListScreen(
    { type: "category", params: { category: "jewelry", brand } },
    navigationMode,
  );
  currentView = "category";
  currentCategory = () => showJewelry(brand);
  document.getElementById("home-new-products").innerHTML = "";

  if (navigationMode !== "restore") scrollToCatalog();

  document.getElementById("search-container").style.display = "block";
  document.getElementById("categories").style.display = "none";

  const content = document.getElementById("content");

  const jewelry = Sorting.apply(products
    .filter((product) => {
      if (product.category !== "Прикраси" || product.status === "sold") {
        return false;
      }

      if (brand === "ALL") {
        return true;
      }

      return product.brand.trim() === brand.trim();
    })
    .sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded)));

  const jewelryBrands = products.filter(
    (product) => product.category === "Прикраси",
  );

  const brands = [
    ...new Set(
      products
        .filter((product) => product.category === "Прикраси" && product.status !== "sold")
        .map((product) => product.brand.trim()),
    ),
  ].sort((a, b) => a.localeCompare(b));

  let html = `
    <div class="top-actions">

<div class="subcategory-menu">

    <div
        class="subcategory-btn all-btn ${brand === "ALL" ? "active" : ""}"
        onclick="showJewelry('ALL')">

        ALL

    </div>

    ${brands
      .map(
        (item) => `

        <div
            class="subcategory-btn ${brand === item ? "active" : ""}"
            onclick="showJewelry('${item}')">

            ${item}

        </div>

    `,
      )
      .join("")}

</div>

</div>
    <h2>JEWELRY</h2>
    <div class="products-grid">
`;

  jewelry.forEach((product) => {
    html += renderProductCard(product);
  });

  html += `</div>`;

  content.innerHTML = html;

  restoreSubcategoryScroll("jewelry");
}

function showWatches(brand = "ALL", navigationMode = "auto") {
  beginListScreen(
    { type: "category", params: { category: "watches", brand } },
    navigationMode,
  );
  currentView = "category";
  currentCategory = () => showWatches(brand);
  document.getElementById("home-new-products").innerHTML = "";
  if (navigationMode !== "restore") scrollToCatalog();
  document.getElementById("search-container").style.display = "block";
  document.getElementById("categories").style.display = "none";
  const content = document.getElementById("content");

  const watches = Sorting.apply(products
    .filter((product) => {
      if (product.category !== "Годинники" || product.status === "sold") {
        return false;
      }

      if (brand === "ALL") {
        return true;
      }

      return product.brand.trim() === brand.trim();
    })
    .sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded)));

  const brands = [
    ...new Set(
      products
        .filter((product) => product.category === "Годинники" && product.status !== "sold")
        .map((product) => product.brand.trim()),
    ),
  ].sort((a, b) => a.localeCompare(b));

  let html = `
    <div class="top-actions">

<div class="subcategory-menu">

    <div
        class="subcategory-btn all-btn ${brand === "ALL" ? "active" : ""}"
        onclick="showWatches('ALL')">

        ALL

    </div>

    ${brands
      .map(
        (item) => `

        <div
            class="subcategory-btn ${brand === item ? "active" : ""}"
            onclick="showWatches('${item}')">

            ${item}

        </div>

    `,
      )
      .join("")}

</div>

    </div>

    <h2>WATCHES</h2>

    <div class="products-grid">
`;

  watches.forEach((product) => {
    html += renderProductCard(product);
  });

  html += `</div>`;

  content.innerHTML = html;

  restoreSubcategoryScroll("watches");
}

function showBags(brand = "ALL", navigationMode = "auto") {
  beginListScreen(
    { type: "category", params: { category: "bags", brand } },
    navigationMode,
  );
  currentView = "category";

  currentCategory = () => showBags(brand);

  document.getElementById("home-new-products").innerHTML = "";

  if (navigationMode !== "restore") scrollToCatalog();

  document.getElementById("search-container").style.display = "block";
  document.getElementById("categories").style.display = "none";

  const content = document.getElementById("content");

  const bags = Sorting.apply(products
    .filter((product) => {
      if (product.category !== "Сумки" || product.status === "sold") {
        return false;
      }

      if (brand === "ALL") {
        return true;
      }

      return product.brand.trim() === brand.trim();
    })
    .sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded)));

  const brands = [
    ...new Set(
      products
        .filter((product) => product.category === "Сумки" && product.status !== "sold")
        .map((product) => product.brand.trim()),
    ),
  ].sort((a, b) => a.localeCompare(b));

  let html = `
    <div class="top-actions">

        <div class="subcategory-menu">

            <div
                class="subcategory-btn all-btn ${brand === "ALL" ? "active" : ""}"
                onclick="showBags('ALL')"
            >
                ALL
            </div>

            ${brands
              .map(
                (item) => `

                <div
                    class="subcategory-btn ${brand === item ? "active" : ""}"
                    onclick="showBags('${item}')"
                >
                    ${item}
                </div>

            `,
              )
              .join("")}

        </div>

    </div>

    <h2>BAGS</h2>

    <div class="products-grid">
    `;

  bags.forEach((product) => {
    html += renderProductCard(product);
  });

  html += `</div>`;

  content.innerHTML = html;

  restoreSubcategoryScroll("bags");
}

function showGlasses(brand = "ALL", navigationMode = "auto") {
  beginListScreen(
    { type: "category", params: { category: "glasses", brand } },
    navigationMode,
  );
  currentView = "category";

  currentCategory = () => showGlasses(brand);

  document.getElementById("home-new-products").innerHTML = "";

  if (navigationMode !== "restore") scrollToCatalog();

  document.getElementById("search-container").style.display = "block";
  document.getElementById("categories").style.display = "none";

  const content = document.getElementById("content");

  const glasses = Sorting.apply(products
    .filter((product) => {
      if (product.category !== "Окуляри" || product.status === "sold") {
        return false;
      }

      if (brand === "ALL") {
        return true;
      }

      return product.brand.trim() === brand.trim();
    })
    .sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded)));

  const brands = [
    ...new Set(
      products
        .filter((product) => product.category === "Окуляри" && product.status !== "sold")
        .map((product) => product.brand.trim()),
    ),
  ].sort((a, b) => a.localeCompare(b));

  let html = `
    <div class="top-actions">

        <div class="subcategory-menu">

            <div
                class="subcategory-btn all-btn ${brand === "ALL" ? "active" : ""}"
                onclick="showGlasses('ALL')"
            >
                ALL
            </div>

            ${brands
              .map(
                (item) => `

                <div
                    class="subcategory-btn ${brand === item ? "active" : ""}"
                    onclick="showGlasses('${item}')"
                >
                    ${item}
                </div>

            `,
              )
              .join("")}

        </div>

    </div>

    <h2>GLASSES</h2>

    <div class="products-grid">
    `;

  glasses.forEach((product) => {
    html += renderProductCard(product);
  });

  html += `</div>`;

  content.innerHTML = html;

  restoreSubcategoryScroll("glasses");
}

function showApparel(brand = "ALL", navigationMode = "auto") {
  beginListScreen(
    { type: "category", params: { category: "apparel", brand } },
    navigationMode,
  );
  currentView = "category";

  currentCategory = () => showApparel(brand);

  document.getElementById("home-new-products").innerHTML = "";

  if (navigationMode !== "restore") scrollToCatalog();

  document.getElementById("search-container").style.display = "block";
  document.getElementById("categories").style.display = "none";

  const content = document.getElementById("content");

  const apparel = Sorting.apply(products
    .filter((product) => {
      if (product.category !== "Одяг" || product.status === "sold") {
        return false;
      }

      if (brand === "ALL") {
        return true;
      }

      return product.brand.trim() === brand.trim();
    })
    .sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded)));

  const brands = [
    ...new Set(
      products
        .filter((product) => product.category === "Одяг" && product.status !== "sold")
        .map((product) => product.brand.trim()),
    ),
  ].sort((a, b) => a.localeCompare(b));

  let html = `
    <div class="top-actions">

        <div class="subcategory-menu">

            <div
                class="subcategory-btn all-btn ${brand === "ALL" ? "active" : ""}"
                onclick="showApparel('ALL')"
            >
                ALL
            </div>

            ${brands
              .map(
                (item) => `

                <div
                    class="subcategory-btn ${brand === item ? "active" : ""}"
                    onclick="showApparel('${item}')"
                >
                    ${item}
                </div>

            `,
              )
              .join("")}

        </div>

    </div>

    <h2>APPAREL</h2>

    <div class="products-grid">
    `;

  apparel.forEach((product) => {
    html += renderProductCard(product);
  });

  html += `</div>`;

  content.innerHTML = html;

  restoreSubcategoryScroll("apparel");
}

function showDecor(brand = "ALL", navigationMode = "auto") {
  beginListScreen(
    { type: "category", params: { category: "decor", brand } },
    navigationMode,
  );
  currentView = "category";

  currentCategory = () => showDecor(brand);

  document.getElementById("home-new-products").innerHTML = "";

  if (navigationMode !== "restore") scrollToCatalog();

  document.getElementById("search-container").style.display = "block";
  document.getElementById("categories").style.display = "none";

  const content = document.getElementById("content");

  const decor = Sorting.apply(products
    .filter((product) => {
      if (product.category !== "Декор" || product.status === "sold") {
        return false;
      }

      if (brand === "ALL") {
        return true;
      }

      return product.brand.trim() === brand.trim();
    })
    .sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded)));

  const brands = [
    ...new Set(
      products
        .filter((product) => product.category === "Декор" && product.status !== "sold")
        .map((product) => product.brand.trim()),
    ),
  ].sort((a, b) => a.localeCompare(b));

  let html = `
    <div class="top-actions">

        <div class="subcategory-menu">

            <div
                class="subcategory-btn all-btn ${brand === "ALL" ? "active" : ""}"
                onclick="showDecor('ALL')"
            >
                ALL
            </div>

            ${brands
              .map(
                (item) => `

                <div
                    class="subcategory-btn ${brand === item ? "active" : ""}"
                    onclick="showDecor('${item}')"
                >
                    ${item}
                </div>

            `,
              )
              .join("")}

        </div>

    </div>

    <h2>DECOR</h2>

    <div class="products-grid">
    `;

  decor.forEach((product) => {
    html += renderProductCard(product);
  });

  html += `</div>`;

  content.innerHTML = html;

  restoreSubcategoryScroll("decor");
}

function showSale(navigationMode = "auto") {
  beginListScreen(
    { type: "category", params: { category: "sale" } },
    navigationMode,
  );
  currentView = "category";
  currentCategory = showSale;

  document.getElementById("home-new-products").innerHTML = "";

  if (navigationMode !== "restore") scrollToCatalog();

  document.getElementById("search-container").style.display = "none";
  document.getElementById("categories").style.display = "none";

  const content = document.getElementById("content");

  const saleProducts = products.filter(
    (product) => product.sale === true && product.status !== "sold",
  );

  let html = `
        <div class="top-actions">
        </div>

        <h2>SALE</h2>

        <div class="products-grid">
    `;

  saleProducts.forEach((product) => {
    html += renderProductCard(product);
  });

  html += `
        </div>
    `;

  content.innerHTML = html;
}

function showArchive(navigationMode = "auto") {
  beginListScreen(
    { type: "category", params: { category: "archive" } },
    navigationMode,
  );
  currentView = "category";
  currentCategory = showArchive;

  document.getElementById("home-new-products").innerHTML = "";

  if (navigationMode !== "restore") scrollToCatalog();

  document.getElementById("search-container").style.display = "none";
  document.getElementById("categories").style.display = "none";

  const content = document.getElementById("content");

  const archivedProducts = products
    .filter((product) => product.status === "sold")
    .reverse();

  let html = `
        <div class="archive-view">
            <div class="top-actions"></div>

            <h2>ARCHIVE</h2>
            <p class="archive-subtitle">Знайшли своїх власників</p>

            <div class="products-grid">
    `;

  archivedProducts.forEach((product) => {
    html += renderProductCard(product);
  });

  html += `
            </div>
        </div>
    `;

  content.innerHTML = html;
}

function showNewProducts(navigationMode = "auto") {
  beginListScreen(
    { type: "category", params: { category: "new" } },
    navigationMode,
  );
  currentView = "category";
  currentCategory = showNewProducts;
  document.getElementById("home-new-products").innerHTML = "";
  if (navigationMode !== "restore") scrollToCatalog();
  document.getElementById("search-container").style.display = "block";
  document.getElementById("categories").style.display = "none";
  const content = document.getElementById("content");

  const newProducts = Sorting.apply(products
    .filter((product) => isNewProduct(product) && product.status !== "sold")
    .sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded)));

  let html = `
    <div class="top-actions">

    </div>
    <h2>Recent Discoveries</h2>
    <div class="products-grid">
`;

  newProducts.forEach((product) => {
    html += renderProductCard(product);
  });

  html += `</div>`;

  content.innerHTML = html;
}
