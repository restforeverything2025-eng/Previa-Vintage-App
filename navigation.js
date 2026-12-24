/* =========================================
   Internal Navigation
========================================= */

let currentView = "home";
// Kept for the current Search module until its dedicated navigation stage.
let navigationSource = "home";
let currentScreen = {
    type: "home",
    params: {},
    scroll: {}
};
let backStack = [];
let telegramBackButton = null;
let telegramBackButtonInitialized = false;
let telegramBackButtonVisible = null;

// Preserve native browser behavior for modified clicks and new-tab actions.
document.addEventListener("click", event => {
    if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
    ) {
        return;
    }

    const target = event.target;
    const link = target && typeof target.closest === "function"
        ? target.closest("a[data-product-link]")
        : null;

    if (!link) return;
    if (link.target && link.target.toLowerCase() !== "_self") return;
    if (link.hasAttribute("download")) return;

    const url = new URL(link.href, window.location.href);
    if (
        url.origin !== window.location.origin ||
        url.pathname !== window.location.pathname
    ) {
        return;
    }

    const productId = url.searchParams.get("product");
    if (!productId || typeof showProduct !== "function") return;

    event.preventDefault();
    showProduct(productId, link.dataset.productSource || "category");
});

function setNavigationSource(source) {
    navigationSource = source;
}

function getNavigationSource() {
    return navigationSource;
}

function cloneScreen(screen) {
    return JSON.parse(JSON.stringify(screen));
}

function syncUrlForScreen(screen) {
    const productId =
        screen && screen.type === "product" && screen.params
            ? screen.params.productId
            : null;

    const url = productId
        ? `${window.location.pathname}?product=${encodeURIComponent(productId)}`
        : window.location.pathname;

    history.replaceState(null, "", url);
}

function applyCurrentScreen(screen) {
    currentScreen = cloneScreen(screen);
    currentView = currentScreen.type;
    syncUrlForScreen(currentScreen);
    if (typeof Sorting !== "undefined") {
        Sorting.syncButtonVisibility(currentScreen);
    }
    syncTelegramBackButtonVisibility();
}

function captureCurrentScreen() {
    const snapshot = cloneScreen(currentScreen);
    snapshot.scroll = {
        ...(snapshot.scroll || {}),
        windowY: window.scrollY || 0
    };

    if (snapshot.type === "category") {
        const menu = document.querySelector(".subcategory-menu");
        snapshot.scroll.subcategoryX = menu ? menu.scrollLeft : 0;
    }

    if (snapshot.type === "favorites") {
        const cards = Array.from(
            document.querySelectorAll("#content .products-grid > .card")
        );
        const firstVisible = cards.find(card => {
            const rect = card.getBoundingClientRect();
            return rect.bottom > 0 && rect.top < window.innerHeight;
        });
        const favoriteButton = firstVisible &&
            firstVisible.querySelector("[data-favorite-product]");

        snapshot.scroll.anchorProductId = favoriteButton
            ? favoriteButton.dataset.favoriteProduct
            : null;
        snapshot.scroll.anchorOffset = firstVisible
            ? firstVisible.getBoundingClientRect().top
            : 0;
    }

    if (snapshot.type === "search" && window.Search) {
        snapshot.search = Search.captureSnapshot();
        const cards = Array.from(
            document.querySelectorAll("#search-results .search-product[data-product-id]")
        );
        const firstVisible = cards.find(card => {
            const rect = card.getBoundingClientRect();
            return rect.bottom > 0 && rect.top < window.innerHeight;
        });
        snapshot.scroll.anchorProductId = firstVisible
            ? firstVisible.dataset.productId
            : null;
        snapshot.scroll.anchorOffset = firstVisible
            ? firstVisible.getBoundingClientRect().top
            : 0;
    }

    return snapshot;
}

function navigateTo(screen) {
    backStack.push(captureCurrentScreen());
    applyCurrentScreen(screen);
}

function replaceCurrentScreen(screen) {
    applyCurrentScreen(screen);
}

function restoreScreenScroll(screen) {
    const scroll = screen && screen.scroll ? screen.scroll : {};

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            if ((screen.type === "favorites" || screen.type === "search") && scroll.anchorProductId) {
                const buttons = Array.from(
                    document.querySelectorAll(screen.type === "favorites"
                        ? "#content [data-favorite-product]"
                        : "#search-results .search-product[data-product-id]")
                );
                const anchor = buttons.find(button =>
                    (screen.type === "favorites"
                        ? button.dataset.favoriteProduct
                        : button.dataset.productId) === scroll.anchorProductId
                );

                if (anchor) {
                    const card = screen.type === "favorites"
                        ? anchor.closest(".card")
                        : anchor;
                    if (card) {
                        const top = card.getBoundingClientRect().top;
                        window.scrollTo(
                            0,
                            Math.max(0, window.scrollY + top - scroll.anchorOffset)
                        );
                    }
                } else {
                    window.scrollTo(0, scroll.windowY || 0);
                }
            } else {
                window.scrollTo(0, scroll.windowY || 0);
            }

            if (screen.type === "category") {
                const menu = document.querySelector(".subcategory-menu");
                if (menu) menu.scrollLeft = scroll.subcategoryX || 0;
            }
        });
    });
}

function renderScreenSnapshot(screen) {
    if (screen.type === "home") {
        goHome({ restore: true, screen });
        if (typeof Sorting !== "undefined") {
            Sorting.syncButtonVisibility(currentScreen);
        }
        restoreScreenScroll(screen);
        return;
    }

    if (screen.type === "category") {
        const categoryRenderers = {
            jewelry: showJewelry,
            watches: showWatches,
            bags: showBags,
            glasses: showGlasses,
            apparel: showApparel,
            decor: showDecor,
            sale: showSale,
            archive: showArchive,
            new: showNewProducts
        };
        const renderer = categoryRenderers[screen.params.category];

        if (!renderer) {
            goHome();
            return;
        }

        if (screen.params.category === "sale" || screen.params.category === "new") {
            renderer("restore");
        } else {
            renderer(screen.params.brand || "ALL", "restore");
        }
    } else if (screen.type === "favorites") {
        showFavorites(true, "restore");
    } else if (screen.type === "product") {
        showProduct(screen.params.productId, "restore", {
            restore: true,
            screen
        });
    } else if (screen.type === "search") {
        Search.restoreSnapshot(screen.search || {});
    } else {
        goHome();
        return;
    }

    if (typeof Sorting !== "undefined") {
        Sorting.syncButtonVisibility(currentScreen);
    }

    restoreScreenScroll(screen);
}

function restorePreviousScreen() {
    if (backStack.length === 0) return false;

    const previous = backStack.pop();
    applyCurrentScreen(previous);
    renderScreenSnapshot(previous);
    return true;
}

function resetNavigationToHome() {
    backStack = [];
    applyCurrentScreen({ type: "home", params: {}, scroll: {} });
}

function beginListScreen(screen, mode = "auto") {
    if (mode === "restore") return;

    if (mode === "navigate") {
        navigateTo(screen);
    } else if (mode === "replace" || currentScreen.type !== "home") {
        replaceCurrentScreen(screen);
    } else {
        navigateTo(screen);
    }
}

function updateNavigation() {
    const backButton = document.getElementById("backBtn");
    if (!backButton) return;

    backButton.style.display = currentView === "home" ? "none" : "flex";
    syncTelegramBackButtonVisibility();
}

function syncTelegramBackButtonVisibility() {
    if (!telegramBackButton) return false;

    const shouldShow =
        currentView !== "home" || hasActiveBackSurface();

    if (shouldShow === telegramBackButtonVisible) return true;

    if (shouldShow) {
        telegramBackButton.show();
    } else {
        telegramBackButton.hide();
    }

    telegramBackButtonVisible = shouldShow;
    return true;
}

function hasActiveBackSurface() {
    const deliveryModal = document.getElementById("delivery-modal");

    if (
        deliveryModal &&
        !deliveryModal.classList.contains("hidden") &&
        deliveryModal.classList.contains("delivery-modal-over-order")
    ) {
        return true;
    }

    if (typeof OrderModal !== "undefined" && OrderModal.isOpen()) return true;
    if (typeof Cart !== "undefined" && Cart.isOpen()) return true;
    if (typeof Sorting !== "undefined" && Sorting.isOpen()) return true;

    const lightbox = document.getElementById("lightbox");
    if (lightbox && getComputedStyle(lightbox).display !== "none") return true;

    const informationalSurfaceIds = [
        "about-modal",
        "delivery-modal",
        "search-service-modal",
        "immerse-modal"
    ];

    return informationalSurfaceIds.some(id => {
        const surface = document.getElementById(id);
        return surface && !surface.classList.contains("hidden");
    });
}

function notifyBackSurfaceChanged() {
    return syncTelegramBackButtonVisibility();
}

function initializeTelegramBackButton() {
    if (telegramBackButtonInitialized) {
        syncTelegramBackButtonVisibility();
        return true;
    }

    const backButton =
        typeof TelegramBridge !== "undefined" &&
        typeof TelegramBridge.getBackButton === "function"
            ? TelegramBridge.getBackButton()
            : null;

    if (
        !backButton ||
        typeof backButton.show !== "function" ||
        typeof backButton.hide !== "function" ||
        typeof backButton.onClick !== "function"
    ) {
        return false;
    }

    telegramBackButton = backButton;
    backButton.onClick(handleBackButton);
    telegramBackButtonInitialized = true;
    syncTelegramBackButtonVisibility();
    return true;
}

function handleBackButton() {
    const deliveryModal = document.getElementById("delivery-modal");

    if (
        deliveryModal &&
        !deliveryModal.classList.contains("hidden") &&
        deliveryModal.classList.contains("delivery-modal-over-order")
    ) {
        closeDelivery();
        return true;
    }

    if (
        typeof OrderModal !== "undefined" &&
        OrderModal.handleBack()
    ) {
        return true;
    }

    if (
        typeof Cart !== "undefined" &&
        Cart.isOpen()
    ) {
        Cart.close();
        return true;
    }

    const lightbox = document.getElementById("lightbox");
    if (lightbox && getComputedStyle(lightbox).display !== "none") {
        closeLightbox();
        return true;
    }

    if (typeof Sorting !== "undefined" && Sorting.isOpen()) {
        Sorting.cancelSelection();
        return true;
    }

    const dismissibleSurfaces = [
        ["about-modal", "closeAbout"],
        ["delivery-modal", "closeDelivery"],
        ["search-service-modal", "closeSearchService"],
        ["immerse-modal", "closeImmerse"],
    ];

    for (const [id, closeFunctionName] of dismissibleSurfaces) {
        const surface = document.getElementById(id);
        if (!surface || surface.classList.contains("hidden")) continue;

        const closeFunction = window[closeFunctionName];
        if (typeof closeFunction === "function") closeFunction();
        return true;
    }

    if (currentView === "search") {
        Search.exitSearchMode();
        if (!restorePreviousScreen()) goHome();
        return true;
    }

    goBack();
    return false;
}

document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;

    const orderOpen =
        typeof OrderModal !== "undefined" && OrderModal.isOpen();
    const cartOpen =
        typeof Cart !== "undefined" && Cart.isOpen();

    if (!orderOpen && !cartOpen) return;

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    handleBackButton();
}, true);

function goBack() {
    if (currentView === "product") {
        if (!restorePreviousScreen()) goHome();
        return;
    }

    if (currentView === "category" || currentView === "favorites") {
        goHome();
    }
}
