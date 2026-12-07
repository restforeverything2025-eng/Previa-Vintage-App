/*
PREVIA

immersive.js

Customer Platform Entry

Responsibility:

- Show Immerse information.
- Prepare Customer Platform entry point.
- Start Customer Platform authentication only
  after explicit customer consent.
==================================================
*/

let telegramLoginLibraryPromise = null;

function showImmerse() {

    const modal =
        document.getElementById("immerse-modal");

    const connectButton =
        document.querySelector(
            ".immerse-connect-btn"
        );

    const closeButton =
        document.querySelector(
            ".immerse-close-btn"
        );

    const question =
        document.querySelector(
            ".immerse-question"
        );

    const loginContainer =
        document.getElementById("telegram-login-container");

    if (Identity.isAuthenticated()) {

        question.textContent =
            "Ви вже з нами ❤️";

        connectButton.style.display =
            "none";

        if (loginContainer) {
            loginContainer.classList.add("hidden");
            loginContainer.style.display = "none";
        }

        closeButton.textContent =
            "OK";

    } else {

        question.textContent =
            "Поринути?";

        connectButton.style.display =
            "block";

        if (loginContainer) {
            loginContainer.classList.add("hidden");
            loginContainer.style.display = "none";
            loginContainer.innerHTML = "";
        }

        closeButton.textContent =
            "НІ";

    }

    const wasOpen = !modal.classList.contains("hidden");
    modal
        .classList
        .remove("hidden");

    if (!wasOpen && typeof window.notifyBackSurfaceChanged === "function") {
        window.notifyBackSurfaceChanged();
    }

}

function closeImmerse() {

    const modal = document.getElementById("immerse-modal");
    const wasOpen = !modal.classList.contains("hidden");
    modal.classList.add("hidden");
    if (wasOpen && typeof window.notifyBackSurfaceChanged === "function") {
        window.notifyBackSurfaceChanged();
    }

}

function loadTelegramLoginLibrary() {

    if (
        typeof Telegram !== "undefined" &&
        Telegram.Login &&
        typeof Telegram.Login.init === "function"
    ) {
        return Promise.resolve();
    }

    if (telegramLoginLibraryPromise) {
        return telegramLoginLibraryPromise;
    }

    telegramLoginLibraryPromise = new Promise(
        (resolve, reject) => {

            const existingScript =
                document.querySelector(
                    'script[data-previa-telegram-login="true"]'
                );

            if (existingScript) {

                existingScript.addEventListener(
                    "load",
                    () => resolve()
                );

                existingScript.addEventListener(
                    "error",
                    () => reject(
                        new Error(
                            "Telegram Login library failed to load."
                        )
                    )
                );

                return;

            }

            const script =
                document.createElement("script");

            script.async = true;
            script.src =
                "https://telegram.org/js/telegram-login.js";
            script.dataset.previaTelegramLogin = "true";

            script.addEventListener(
                "load",
                () => resolve()
            );

            script.addEventListener(
                "error",
                () => reject(
                    new Error(
                        "Telegram Login library failed to load."
                    )
                )
            );

            document.head.appendChild(script);

        }
    );

    return telegramLoginLibraryPromise;

}

function prepareTelegramOidcLogin() {

    if (
        !Config.telegramOidcNonceStorageKey ||
        typeof sessionStorage === "undefined"
    ) {
        throw new Error(
            "Telegram OIDC nonce storage is unavailable."
        );
    }

    let nonce;

    if (
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID === "function"
    ) {
        nonce = crypto.randomUUID();
    } else if (
        typeof crypto !== "undefined" &&
        typeof crypto.getRandomValues === "function"
    ) {
        const bytes = new Uint8Array(32);
        crypto.getRandomValues(bytes);
        nonce = Array.from(bytes, byte =>
            byte.toString(16).padStart(2, "0")
        ).join("");
    } else {
        throw new Error(
            "Secure random generator is unavailable."
        );
    }

    sessionStorage.setItem(
        Config.telegramOidcNonceStorageKey,
        nonce
    );

    return nonce;

}

async function openTelegramLogin() {

    await loadTelegramLoginLibrary();

    if (
        typeof Telegram === "undefined" ||
        !Telegram.Login ||
        typeof Telegram.Login.auth !== "function"
    ) {
        throw new Error(
            "Telegram Login library is unavailable."
        );
    }

    const clientId =
        Number(Config.telegramOidcClientId);

    if (!Number.isSafeInteger(clientId) || clientId <= 0) {
        throw new Error(
            "Telegram OIDC Client ID is invalid."
        );
    }

    const nonce =
        prepareTelegramOidcLogin();

    Telegram.Login.auth(
        {
            client_id: clientId,
            scope: ["profile"],
            nonce
        },
        window.handleTelegramLogin
    );

}

async function enterCustomerPlatform() {

    if (Identity.isAuthenticated()) {

        showImmerse();

        return;

    }

    if (TelegramBridge.isTelegramMiniApp()) {

        try {

            const identity =
                await TelegramBridge.connect();

            console.log(
                "Customer Platform entered:",
                identity
            );

            const personalizationReady =
                await initializePersonalizationFavorites(true);

            if (!personalizationReady) {

                throw new Error(
                    "Customer Platform personalization initialization failed."
                );

            }

            console.log(
                "Customer Platform personalization initialized."
            );

            closeImmerse();

        } catch (error) {

            console.error(
                "Customer Platform entry failed:",
                error
            );

        }

        return;

    }

    try {

        await openTelegramLogin();

    } catch (error) {

        console.error(
            "Telegram OIDC Login initialization failed:",
            error
        );

        if (typeof showToast === "function") {
            showToast(
                "Не вдалося відкрити Telegram. Спробуйте ще раз."
            );
        }

    }

}

function initializeImmerse() {

    const modal =
        document.getElementById("immerse-modal");

    modal.addEventListener(
        "click",
        function(event) {

            if (event.target === modal) {

                closeImmerse();

            }

        }
    );

}

document.addEventListener(
    "DOMContentLoaded",
    initializeImmerse
);
