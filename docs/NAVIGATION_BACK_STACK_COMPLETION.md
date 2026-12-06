# Navigation Back Stack — Completion Report

**Project:** PREVIA Vintage App
**Repository:** `Previa-Vintage-App`
**Feature branch:** `feature/navigation-back-stack`
**Target branch:** `main`
**Status:** Completed and accepted
**Pull Request:** [#8 — feat: add navigation back stack for PREVIA](https://github.com/restforeverything2025-eng/Previa-Vintage-App/pull/8)

---

## 1. Objective

The Navigation Back Stack project was initiated to establish predictable internal navigation throughout the PREVIA Vintage App, particularly when the application is used as a Telegram Mini App on mobile devices.

The original problem was that Android's horizontal edge-swipe gesture could minimize or close the Telegram Mini App instead of returning the user to the previous screen inside the catalog.

The goal was to introduce a consistent internal navigation model, preserve the state of previously visited screens, and provide unified Back behavior for the catalog, search, cart, and order modal.

The implementation was divided into three stages:

- Stage 1 — Internal Navigation History & Screen Restoration
- Stage 2 — Search Navigation
- Stage 3A — Cart and OrderModal Back Integration

## 2. Architecture Overview

The implementation introduced a centralized screen navigation model based on:

- `currentScreen` — describes the currently active screen and its state.
- `backStack` — stores snapshots of previously visited screens.

The screen model supports the following screen types:

- `home`
- `category`
- `favorites`
- `search`
- `product`

A screen snapshot contains the information required to restore the previous view without storing DOM elements or complete HTML.

Depending on the screen type, the snapshot may include:

- Screen type and parameters.
- Product ID.
- Category and selected brand.
- Vertical scroll position.
- Horizontal category-menu scroll position.
- Search query and search state.
- Product anchor and relative offset for scroll restoration.

### Navigation operations

Three main operations form the navigation model:

- `navigateTo(screen)` — saves the current screen snapshot and opens the next screen.
- `replaceCurrentScreen(screen)` — replaces the current screen without adding another history entry.
- `restorePreviousScreen()` — restores the previous snapshot without creating a new history entry.

The existing `currentView` variable remains synchronized where required by other application modules.

### URL synchronization

Product navigation continues to use the existing URL synchronization mechanism based on `history.replaceState()`.

- Opening a product adds its ID to the URL as `?product=ID`.
- Returning to another product updates the URL to that product.
- Returning to Home, Category, Favorites, or Search removes the product query.
- An invalid direct product ID returns the application to Home and clears the invalid query.

The implementation does not introduce `pushState()`, `popstate`, or browser-history navigation.

### Scroll restoration

Screen restoration uses product anchors and saved offsets where applicable, with the saved vertical scroll position as a fallback.

Category restoration also preserves horizontal subcategory-menu position.

Favorites restoration uses a product ID and relative offset to return the user to approximately the same visible position.

---

## 3. Stage 1 — Internal Navigation History & Screen Restoration

**Commit:** `5c19d0e94b37ab0712a4182547eee983a3fcf5fd`
**Commit message:** `Implement internal product navigation history`

### Implemented

- Centralized screen navigation history.
- Screen snapshots and restoration.
- Product-to-product navigation history.
- Direct product URL handling.
- Category and brand state restoration.
- Favorites state and scroll restoration.
- URL synchronization through the existing `replaceState()` mechanism.
- Protection against unnecessary history entries when replacing the current screen.

### Files changed

- `navigation.js`
- `product.js`
- `catalog.js`
- `favorites-page.js`
- `home.js`
- `app.js`

### Manual verification

The following scenarios were tested successfully:

1. Home → Watches → Product → Back → Watches.
2. Navigation through related products and returning through the product chain.
3. Category and selected brand restoration, including vertical and horizontal scroll positions.
4. Favorites restoration, including the previously visible product position.
5. Opening a valid product through a direct URL.
6. Handling an invalid product URL and returning to Home.

All tested scenarios passed.

---

## 4. Stage 2 — Search Navigation

**Commit:** `49be983959e6a7cbce5927f38d7fc4251cd334bb`
**Commit message:** `feat: integrate search with navigation back stack`

### Implemented

Search was integrated into the same `currentScreen` / `backStack` navigation model.

The implementation preserves the search context when the user opens a product and then returns to Search.

The following behavior was introduced:

- The first entry into Search saves the parent screen.
- Repeated focus on Search does not create additional history entries or reset the query.
- Search query and results are preserved when opening a product.
- The Search interface is suspended while a product is open, without clearing its state.
- Returning from a product restores the Search interface, query, results, and position.
- Related-product navigation works while retaining the Search context.
- Clearing the query cancels pending debounce work.
- Exiting Search clears its query and results.

Scroll restoration uses a product anchor and relative offset, with the saved vertical position as a fallback.

### Files changed

- `navigation.js`
- `product.js`
- `search.js`
- `style.css`

### Manual verification

The following scenarios were tested successfully:

1. Home → Search → Back.
2. Category → Search → Back, preserving the selected brand and scroll position.
3. Search → Product → Back, restoring the query and results.
4. Search → Product → Related Product → Back through the complete navigation chain.
5. Repeated Search focus without resetting the current query or results.
6. Clearing Search during debounce without old results reappearing.
7. Restoring the previous search-result position.

Regression checks for Stage 1 were also repeated successfully.

---

## 5. Stage 3A — Cart and OrderModal Back Integration

**Commit:** `202d5fff47f9cbe7c50ab2c6ea777bf94d87563d`
**Commit message:** `feat: integrate cart and order modal with back navigation`

### Architecture decision

A separate generic Surface Stack was not introduced.

The existing `currentScreen` / `backStack` remains responsible exclusively for screen navigation.

Cart and OrderModal are treated as temporary UI surfaces layered over the current screen. Opening or closing these surfaces does not modify screen history.

The common Back dispatcher uses the following priority:

1. OrderModal
2. Cart
3. Existing screen navigation

This ensures that Back first closes or navigates within the currently active surface instead of unexpectedly changing the underlying catalog screen.

### Cart behavior

- `Cart.isOpen()` provides a consistent way to determine whether the Cart is open.
- Back closes Cart while preserving the underlying screen.
- Checkout continues to close Cart and open OrderModal with the selected cart items.
- Back from an OrderModal opened through Cart returns the user to Cart.

### OrderModal behavior

The implementation distinguishes between the OrderModal opened from Cart and the standalone OrderModal.

**When opened from Cart:**

- Back from the form closes OrderModal and reopens Cart.

**When opened independently:**

- Back from the form returns to the product-selection step.
- Form values are preserved during this transition.

**Other states:**

- Back from product selection closes OrderModal.
- Back from the success screen closes OrderModal.

Existing close controls and backdrop behavior remain supported.

### Submission protection

A submission guard prevents the user from closing or navigating away from OrderModal while an order is being submitted.

`OrderIntegration.js` remains the single source of truth for submission state.

- `isSubmitting()` exposes the existing submission state.
- Back is consumed during submission but does not perform navigation.
- Modal closing is blocked while submission is active.
- The existing order submission, payload, success, and error flows were not redesigned.

The submission guard is released through the existing submission completion flow.

### Escape behavior

Escape is integrated into the common Back handling for Cart and OrderModal.

One Escape action handles one active surface.

When both surfaces are closed, the existing Lightbox Escape behavior remains available.

### Files changed

- `Cart.js`
- `OrderIntegration.js`
- `OrderModal.js`
- `navigation.js`

### Manual verification

The following scenarios were tested successfully:

1. Cart over Product → Back closes Cart and preserves Product.
2. Cart → Checkout → Back closes OrderModal and reopens Cart.
3. Cart → Checkout → internal Back returns to Cart.
4. Standalone OrderModal form → Back returns to product selection and preserves form data.
5. Standalone OrderModal selection → Back closes the modal.
6. Closing OrderModal through X and backdrop.
7. Escape closes OrderModal and Cart independently.
8. Lightbox continues to close through Escape when Cart and OrderModal are closed.
9. Closing temporary surfaces does not alter screen history or catalog position.

---

## 6. Final Integration Verification

After the implementation was merged into `main`, the remaining verification was performed on an actual mobile device with the CMS/Core integration environment connected.

The user confirmed successful completion of:

- The remaining order-submission integration test involving CMS/Core.
- The Stage 1 test set.
- The Stage 2 test set.
- The Stage 3A test set.

All reported checks passed successfully.

This completes the previously deferred real integration verification of the order-submission protection and the complete Navigation Back Stack workflow.

---

## 7. Git Integration

The implementation was developed on:

`feature/navigation-back-stack`

The work was merged through:

**Pull Request #8**

[https://github.com/restforeverything2025-eng/Previa-Vintage-App/pull/8](https://github.com/restforeverything2025-eng/Previa-Vintage-App/pull/8)

### Final commits

| Stage    | Commit    |
| -------- | --------- |
| Stage 1  | `5c19d0e` |
| Stage 2  | `49be983` |
| Stage 3A | `202d5ff` |

### Main branch merge

Merge commit:

`ac0885c9167d6e0bcca036b23550dd5ee6fb9c03`

The local `main` branch was synchronized with `origin/main`.

At the time of synchronization:

- Local `main` matched `origin/main`.
- Working tree was clean.
- Feature branch was preserved.
- No deployment was performed as part of the merge operation.
- No CMS or Core repository changes were included in this PR.

---

## 8. Scope Boundaries and Future Work

The following items were deliberately excluded from this project:

- Telegram WebApp BackButton integration.
- Android edge-swipe handling.
- Browser history integration through `pushState()`, `popstate`, or `history.back()`.
- Integration of About, Delivery, Search Service, and Immerse modals into the common Back dispatcher.
- A generic Surface Stack architecture.
- Changes to the order submission payload, OrderClient, or order-processing flow.

These items may be considered separately in future development.

In particular, Telegram's official BackButton integration and any edge-swipe behavior should be evaluated as a separate task, based on the completed internal navigation model.

---

## 9. Final Status

**Navigation Back Stack — COMPLETED**

Stages 1, 2, and 3A have been implemented, reviewed, manually tested, committed, and merged into `main`.

The user has additionally confirmed successful mobile integration testing with CMS/Core and successful execution of all three stage test sets.

The resulting navigation model provides consistent internal Back behavior across the catalog screens, Search, Cart, and OrderModal while preserving screen state and preventing unintended navigation during order submission.

**Final accepted main commit:**

`ac0885c9167d6e0bcca036b23550dd5ee6fb9c03`
