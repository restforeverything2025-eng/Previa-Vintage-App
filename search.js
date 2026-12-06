/*
=========================================================
PREVIA Search 2.0
Version: 1.0
Status: Development
=========================================================
*/

    const SEARCH_DELAY = 500;

class SearchManager {

    constructor() {

    this.state = "HOME";
    this.searchTimer = null;

    const clearButton = document.getElementById("search-clear");

    if (clearButton) {
        clearButton.addEventListener("click", () => {
            this.clearSearch();
        });
    }

    console.log("SearchManager initialized");

}

setMessage(text) {

    const message = document.getElementById("search-message");

    if (!message) return;

    message.textContent = text;

}

renderResults(results) {

    const container = document.getElementById("search-results");

    if (!container) return;

    if (results.length === 0) {

        container.innerHTML = "<p>Нічого не знайдено.</p>";

        return;

    }

    let html = "";

    results.forEach(product => {

        html += this.renderProductCard(product);

    });

    container.innerHTML = html;

}

resetSearchView() {

    const results = document.getElementById("search-results");

    const suggestions = document.getElementById("search-suggestions");

    if (results) {

        results.innerHTML = "";

    }

    if (suggestions) {

        suggestions.innerHTML = "";

    }

    this.setMessage("Почніть вводити назву, бренд або SKU.");

}

clearSearch() {

    if (this.searchTimer) {
        clearTimeout(this.searchTimer);
        this.searchTimer = null;
    }

    const input = document.getElementById("searchInput");

    const results = document.getElementById("search-results");

    const suggestions = document.getElementById("search-suggestions");

    const clearButton = document.getElementById("search-clear");

    if (input) {
        input.value = "";
    }

    if (clearButton) {
    clearButton.hidden = true;
   }

    this.query = "";

    if (results) {
        results.innerHTML = "";
    }

    if (suggestions) {
        suggestions.innerHTML = "";
    }

    this.setMessage("Почніть вводити назву, бренд або SKU.");

    this.state = "SEARCH";

}

renderProductCard(product) {

    return `

        <div
            class="search-product"
            data-product-id="${product.id}"
            onclick="showProduct('${product.id}', 'search')"
        >

            <img
                src="${product.images[0]}"
                class="search-product-image"
                alt="${product.name}"
                loading="lazy"
            >

            <div class="search-product-info">

                <div class="search-product-brand">

                    ${product.brand}

                </div>

                <div class="search-product-name">

                    ${product.name}

                </div>

            </div>

        </div>

    `;

}

handleInput(value) {

    value = value.trim().toLowerCase();

    this.query = value;

    if (this.searchTimer) {
        clearTimeout(this.searchTimer);
    }

    const clearButton = document.getElementById("search-clear");

    if (clearButton) {
        clearButton.hidden = value.length === 0;
    }

    if (value.length === 0) {

    this.resetSearchView();

    this.searchTimer = null;

    return;

}

    if (value.length < 3) {

    this.resetSearchView();

    this.searchTimer = null;

    this.setMessage("Введіть мінімум 3 символи...");

    return;

}

    this.searchTimer = setTimeout(() => {

        const results = this.performSearch(value);

        this.renderResults(results);

        this.searchTimer = null;

    }, SEARCH_DELAY);

}

performSearch(query) {

    query = query.trim().toLowerCase();

    const results = [

        ...this.searchByName(query),

        ...this.searchByBrand(query),

        ...this.searchBySKU(query),

        ...this.searchByDescription(query)

    ];

    const uniqueResults = this.removeDuplicates(results);

    return uniqueResults;

}

searchByName(query) {

    return products.filter(product =>

        product.name
            .toLowerCase()
            .includes(query)

    );

}

searchByBrand(query) {

    return products.filter(product =>

        product.brand
            .toLowerCase()
            .includes(query)

    );

}

searchBySKU(query) {

    return products.filter(product =>

        (product.sku || "")
            .toLowerCase()
            .replace(/-/g, "")
            .includes(query)

    );

}

searchByDescription(query) {

    return products.filter(product =>

        product.description
            .toLowerCase()
            .includes(query)

    );

}

removeDuplicates(results) {

    const unique = [];

    const ids = new Set();

    results.forEach(product => {

        if (!ids.has(product.id)) {

            ids.add(product.id);

            unique.push(product);

        }

    });

    return unique;

}

enterSearchMode() {

    if (currentScreen.type === "search") {
        document.body.classList.remove("search-suspended");
        document.body.classList.add("search-mode");
        return;
    }

    const parent = cloneScreen(currentScreen);
    this.query = "";
    this.state = "SEARCH";
    this.resetSearchView();
    navigateTo({
        type: "search",
        params: { parentType: parent.type },
        scroll: {},
        search: { query: "", state: "SEARCH" }
    });
    document.body.classList.remove("search-suspended");
    document.body.classList.add("search-mode");

    const clearButton = document.getElementById("search-clear");

    if (clearButton) {
        clearButton.hidden = true;
    }

    console.log("Search Mode");

}

exitSearchMode() {

    if (this.searchTimer) {
        clearTimeout(this.searchTimer);
        this.searchTimer = null;
    }
    this.query = "";
    this.state = "HOME";
    const input = document.getElementById("searchInput");
    if (input) input.value = "";
    const clearButton = document.getElementById("search-clear");
    if (clearButton) clearButton.hidden = true;
    this.resetSearchView();
    document.body.classList.remove("search-mode", "search-suspended");

}

suspendSearchMode() {
    document.body.classList.remove("search-mode");
    document.body.classList.add("search-suspended");
}

captureSnapshot() {
    const input = document.getElementById("searchInput");
    return {
        query: input ? input.value : (this.query || ""),
        state: this.state
    };
}

restoreSnapshot(snapshot = {}) {
    const query = String(snapshot.query || "");
    const input = document.getElementById("searchInput");
    if (input) input.value = query;
    this.query = query.trim().toLowerCase();
    this.state = "SEARCH";

    const clearButton = document.getElementById("search-clear");
    if (clearButton) clearButton.hidden = this.query.length === 0;
    const suggestions = document.getElementById("search-suggestions");
    if (suggestions) suggestions.innerHTML = "";

    if (this.query.length >= 3) {
        this.renderResults(this.performSearch(this.query));
        this.setMessage("");
    } else {
        const results = document.getElementById("search-results");
        if (results) results.innerHTML = "";
        this.setMessage(this.query.length
            ? "Введіть мінімум 3 символи..."
            : "Почніть вводити назву, бренд або SKU.");
    }

    document.body.classList.remove("search-suspended");
    document.body.classList.add("search-mode");
}

}

window.Search = new SearchManager();
