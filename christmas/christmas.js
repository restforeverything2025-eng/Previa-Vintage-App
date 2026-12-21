/* NewCatalog — Elegant Christmas v4. Isolated seasonal effects only. */
(() => {
    "use strict";

    const KEY = "__newCatalogChristmas";
    if (window[KEY]) return;

    const CONFIG = {
        desktopCount: 34,
        mobileCount: 18,
        breakpoint: 767
    };

    const ROOT_CLASS = "christmas-season-active";
    const DISABLED_CLASS = "christmas-effects-disabled";

    let layer = null;
    let started = false;
    let breakpointQuery = null;

    const random = (min, max) => Math.random() * (max - min) + min;

    function makeFlake(index) {
        const el = document.createElement("span");
        const duration = random(12, 25);

        el.className = "christmas-snowflake";
        el.setAttribute("aria-hidden", "true");

        // FE0E asks supporting platforms to render the snowflake as text.
        el.textContent = Math.random() > 0.72 ? "\u2727\uFE0E" : "\u2744\uFE0E";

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

        const mobile = breakpointQuery
            ? breakpointQuery.matches
            : window.innerWidth <= CONFIG.breakpoint;

        const count = mobile ? CONFIG.mobileCount : CONFIG.desktopCount;
        const fragment = document.createDocumentFragment();

        for (let i = 0; i < count; i++) {
            fragment.appendChild(makeFlake(i));
        }

        layer.replaceChildren(fragment);
    }

    function onBreakpointChange() {
        // Rebuild only when crossing the mobile/desktop breakpoint,
        // not on every small viewport resize.
        buildSnowfall();
    }

    function start() {
        if (started) return;
        started = true;

        document.documentElement.classList.add(ROOT_CLASS);

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const saveData = Boolean(navigator.connection && navigator.connection.saveData);

        if (reducedMotion || saveData) {
            document.documentElement.classList.add(DISABLED_CLASS);
            return;
        }

        layer = document.createElement("div");
        layer.className = "christmas-snow-layer";
        layer.setAttribute("aria-hidden", "true");
        document.body.appendChild(layer);

        breakpointQuery = window.matchMedia(`(max-width: ${CONFIG.breakpoint}px)`);
        buildSnowfall();

        if (typeof breakpointQuery.addEventListener === "function") {
            breakpointQuery.addEventListener("change", onBreakpointChange);
        } else if (typeof breakpointQuery.addListener === "function") {
            // Compatibility with older Safari/WebViews.
            breakpointQuery.addListener(onBreakpointChange);
        }
    }

    function destroy() {
        if (breakpointQuery) {
            if (typeof breakpointQuery.removeEventListener === "function") {
                breakpointQuery.removeEventListener("change", onBreakpointChange);
            } else if (typeof breakpointQuery.removeListener === "function") {
                breakpointQuery.removeListener(onBreakpointChange);
            }
        }

        if (layer) layer.remove();
        layer = null;
        breakpointQuery = null;

        document.documentElement.classList.remove(ROOT_CLASS, DISABLED_CLASS);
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
