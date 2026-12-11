/*
==================================================
PREVIA

OrderIntegration.js

Checkout integration layer.

Responsibility:
- Intercept the existing OrderModal submit event.
- Build the trusted client-side checkout payload.
- Send it through OrderClient to PREVIA Core.
- Clear Cart only after Core confirms success.
- Keep the same idempotency key when a retry is needed.
- Reflect successful reservation in the current App session.

Does NOT:
- Contain API secrets.
- Trust client price/title as authoritative.
- Generate providerId.
- Write directly to CMS.
==================================================
*/

(() => {

    let submitting = false;

    function getVisibleOrderModal() {
        const modal = document.getElementById("order-modal");
        if (!modal || modal.classList.contains("hidden")) return null;
        return modal;
    }

    function getSubmitButton(modal) {
        return modal.querySelector(".order-submit-btn");
    }

    function setSubmitting(modal, value) {
        submitting = value;
        const button = getSubmitButton(modal);
        if (!button) return;
        button.disabled = value;
        button.textContent = value ? "ОБРОБКА..." : "ЗАМОВИТИ";
    }

    window.OrderIntegration = Object.freeze({
        isSubmitting: () => submitting
    });

    function setError(modal, message) {
        let element = modal.querySelector(".order-submit-message");
        if (!element) {
            element = document.createElement("div");
            element.className = "order-submit-message";
            element.setAttribute("role", "alert");
            element.setAttribute("aria-live", "polite");
            const form = modal.querySelector("#order-form");
            if (form) form.appendChild(element);
        }
        element.textContent = message;
    }

    function clearError(modal) {
        const element = modal.querySelector(".order-submit-message");
        if (element) element.textContent = "";
    }

    function showSuccess(modal) {
        modal.querySelectorAll(".order-step").forEach(step => {
            step.classList.toggle("hidden", Number(step.dataset.step) !== 3);
        });
    }

     function buildDraft(form) {
        const formData = new FormData(form);

        if (
            typeof OrderModal === "undefined" ||
            typeof OrderModal.getItems !== "function"
        ) {
            throw new Error(
                "OrderIntegration.buildDraft(): OrderModal.getItems() is not available.",
            );
        }

        const orderProducts = OrderModal.getItems();

        return {
            customer_name: formData.get("customer_name"),
            phone: formData.get("phone"),
            contact_preferences: formData.getAll("contact_preferences"),
            email: formData.get("email"),
            payment_method: formData.get("payment_method"),
            items: orderProducts.map((product) => ({
                sku: product.sku || "",
                quantity: 1,
            })),
        };
    }

    function markOrderItemsReserved(items) {
        if (!Array.isArray(items) || typeof products === "undefined") return;

        const reservedSkus = new Set(
            items
                .map(item => String(item?.sku || "").trim())
                .filter(Boolean)
        );

        if (!reservedSkus.size) return;

        products.forEach(product => {
            if (reservedSkus.has(String(product?.sku || "").trim())) {
                product.status = "reserved";
            }
        });

        if (typeof currentProduct !== "undefined" && currentProduct) {
            if (reservedSkus.has(String(currentProduct.sku || "").trim())) {
                currentProduct.status = "reserved";
            }
        }

        // Update every already-rendered product status badge in the current view.
        reservedSkus.forEach(sku => {
            const product = products.find(
                item => String(item?.sku || "").trim() === sku
            );
            if (!product) return;

            document
                .querySelectorAll(`[data-product-status="${product.id}"]`)
                .forEach(element => {
                    element.innerHTML = getStatus(product.status);
                });
        });

        if (typeof Cart !== "undefined" && typeof Cart.refreshUI === "function") {
            Cart.refreshUI();
        }
    }

    async function handleSubmit(event) {
        const form = event.target;
        if (!form || form.id !== "order-form") return;

        const modal = getVisibleOrderModal();
        if (!modal) return;

        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();

        if (submitting) return;

        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        clearError(modal);
        setSubmitting(modal, true);

        try {
            const draft = buildDraft(form);
            const result = await OrderClient.createOrder(draft);

            markOrderItemsReserved(draft.items);

            if (typeof Cart !== "undefined" && typeof Cart.clear === "function") {
                Cart.clear();
            }

            showSuccess(modal);

            if (typeof OrderClient.resetCheckoutAttempt === "function") {
                OrderClient.resetCheckoutAttempt();
            }

            console.log("PREVIA Order created:", result);

        } catch (error) {
            console.error("PREVIA Order submission failed:", error);

            const message =
                error?.code === "IDEMPOTENCY_CONFLICT"
                    ? "Цей запит уже використано для іншого замовлення. Почніть оформлення ще раз."
                    : error?.code === "PRODUCT_NOT_AVAILABLE"
                        ? "Одна або декілька позицій вже заброньовані або продані. Оновіть каталог та спробуйте ще раз."
                        : error?.code === "AUTHENTICATION_ERROR"
                            ? "Не вдалося підтвердити Telegram. Відкрийте PREVIA з Telegram та спробуйте ще раз."
                            : "Не вдалося оформити замовлення. Спробуйте ще раз трохи пізніше.";

            setError(modal, message);

        } finally {
            setSubmitting(modal, false);
        }
    }

    document.addEventListener("submit", handleSubmit, true);

})();
