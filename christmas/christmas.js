/* NewCatalog — Elegant Christmas. Isolated seasonal effects only. */
(() => {
    "use strict";

    const KEY = "__newCatalogChristmas";
    if (window[KEY]) return;

    const CONFIG = { desktopCount: 34, mobileCount: 18, breakpoint: 767 };
    let layer = null;
    let observer = null;
    let resizeTimer = null;
    let started = false;

    const random = (min, max) => Math.random() * (max - min) + min;

    function makeFlake(index) {
        const el = document.createElement("span");
        const duration = random(12, 25);
        el.className = "christmas-snowflake";
        el.setAttribute("aria-hidden", "true");
        el.textContent = Math.random() > 0.72 ? "✧" : "❄";
        el.style.left = `${random(0, 100)}vw`;
        el.style.fontSize = `${random(5, 13)}px`;
        el.style.opacity = random(0.28, 0.78).toFixed(2);
        el.style.setProperty("--snow-duration", `${duration}s`);
        el.style.setProperty("--snow-delay", `${random(-duration, 0)}s`);
        el.style.setProperty("--snow-drift", `${random(-65, 65)}px`);
        el.style.setProperty("--snow-rotation", `${random(180, 540)}deg`);
        el.dataset.index = String(index);
        return el;
    }

    function buildSnowfall() {
        if (!layer) return;
        const mobile = matchMedia(`(max-width: ${CONFIG.breakpoint}px)`).matches;
        const count = mobile ? CONFIG.mobileCount : CONFIG.desktopCount;
        const fragment = document.createDocumentFragment();
        for (let i = 0; i < count; i++) fragment.appendChild(makeFlake(i));
        layer.replaceChildren(fragment);
    }

    function decorateCards(root = document) {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const selector = ".products-grid > .card";
        if (root instanceof Element && root.matches(selector)) {
            root.classList.add("christmas-card-snow");
        }
        if (root.querySelectorAll) {
            root.querySelectorAll(selector).forEach(card =>
                card.classList.add("christmas-card-snow")
            );
        }
    }

    function onResize() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(buildSnowfall, 180);
    }

    function start() {
        if (started) return;
        started = true;

        const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const saveData = Boolean(navigator.connection && navigator.connection.saveData);
        if (reduced || saveData) {
            document.documentElement.classList.add("christmas-effects-disabled");
            return;
        }

        layer = document.createElement("div");
        layer.className = "christmas-snow-layer";
        layer.setAttribute("aria-hidden", "true");
        document.body.appendChild(layer);

        buildSnowfall();
        decorateCards();

        observer = new MutationObserver(records => {
            records.forEach(record => record.addedNodes.forEach(node => {
                if (node.nodeType === Node.ELEMENT_NODE) decorateCards(node);
            }));
        });
        observer.observe(document.body, { childList: true, subtree: true });
        window.addEventListener("resize", onResize, { passive: true });
    }

    function destroy() {
        if (observer) observer.disconnect();
        observer = null;
        window.removeEventListener("resize", onResize);
        clearTimeout(resizeTimer);
        if (layer) layer.remove();
        layer = null;
        document.querySelectorAll(".christmas-card-snow").forEach(card =>
            card.classList.remove("christmas-card-snow")
        );
        document.documentElement.classList.remove("christmas-effects-disabled");
        started = false;
    }

    window[KEY] = Object.freeze({
        start,
        destroy,
        isActive: () => started && Boolean(layer)
    });

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start, { once: true });
    } else {
        start();
    }
})();
