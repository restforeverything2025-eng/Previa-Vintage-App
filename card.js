/* =========================================
   Product Card Module
   Shared product card renderer
========================================= */

function escapeCardAttribute(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/\"/g, "&quot;")
        .replace(/'/g, "&#39;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

function getProductCardUrl(productId) {
    return `${window.location.pathname}?product=${encodeURIComponent(productId)}`;
}

function renderProductCard(
    product,
    source = "category",
    showStatus = true
)
{

    const productUrl = escapeCardAttribute(getProductCardUrl(product.id));
    const productName = escapeCardAttribute(product.name);
    const productSource = escapeCardAttribute(source);

    const cartButton = product.status === "available"
        ? `
            <button
                class="cart-add-button"
                type="button"
                data-cart-product="${product.id}"
                onclick="event.stopPropagation(); Cart.add('${product.id}')"
            >
                ${Cart.has(product.id) ? "У КОШИКУ" : "ДОДАТИ В КОШИК"}
            </button>
        `
        : "";

    return `
        <div class="card">

        <a
            class="card-product-link"
            data-product-link
            data-product-source="${productSource}"
            href="${productUrl}"
            aria-label="Переглянути товар: ${productName}"
        ></a>

        <div
            class="favorite-button ${Favorites.has(product.id) ? "active" : ""}"
            data-favorite-product="${product.id}"
            aria-pressed="${Favorites.has(product.id)}"
            aria-disabled="${!Favorites.isReady()}"
            onclick="toggleFavorite('${product.id}', this, event)"
        >
            ${Icons.getHeart()}
        </div>

        <div class="catalog-image-wrapper">

        ${product.sale
            ? `
                <div class="sale-badge">
                    ${Icons.getDiscount()}
                    <span>−${product.salePercent}%</span>
                </div>
            `
            : ""
        }

        <img
            src="${product.images[0]}"
            alt="${product.name}"
            class="catalog-image"
            loading="lazy"
        >
</div>

            <h3>${product.name}</h3>

            ${product.sale
                ? `
                    <div class="sale-price-main">

                         <span class="old-price">
                             ${formatOldPrice(product)}
                         </span>

                         <span class="current-price">
                             ${formatPrice(product)}
                         </span>

                    </div>
                  `
                : `
                    <p class="product-price">
                            ${formatPrice(product)}
                    </p>
                  `
            }

            ${product.currency === "EUR"
                ? `<p class="card-price-uah">${formatPriceUAHShort(product)}</p>`
                : ""
            }

            ${showStatus
                ? `<p data-product-status="${product.id}">${getStatus(product.status)}</p>`
                : ""
            }

            ${cartButton}

        </div>
    `;

}

function renderRelatedProductCard(product) {
    const productUrl = escapeCardAttribute(getProductCardUrl(product.id));
    const productName = escapeCardAttribute(product.name);

    return `

        <a
            class="related-card"
            data-product-link
            data-product-source="related"
            href="${productUrl}"
            aria-label="Переглянути товар: ${productName}"
        >

            <img
                src="${product.images[0]}"
                alt="${product.name}"
                class="related-image"
                loading="lazy"
            >

            <div class="related-title">

                ${product.name}

            </div>

        </a>

    `;

}
