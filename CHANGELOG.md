# Decision log — Mini-shop (Task 3)

# Decision log — Mini-Shop (Task 3)

## 2026-12-09 — Choosing Zustand Store, Store Shape, Context vs Store Split, and E2E Strategy

- **Did:** Defined the core architectural decisions for Task 3 (State Management + Context): state management library, store slice structure, separation between React Context and global store, and Playwright E2E test plan
- **Options considered:**
  - State library: Redux Toolkit vs Zustand — criteria: boilerplate amount, built-in `localStorage` persistence (`persist` middleware), selective subscriptions without `<Provider>`, unit-test simplicity, and compatibility with TanStack Query in Task 4
  - Store shape: single unified store with `products` and `cart` slices vs separate stores — criteria: cross-slice actions (`addToCart` referencing product data), selective state subscriptions (`useShopStore(selector)`), partial persistence (`partialize` saving only `cart`)
  - Context vs Store (Feature 6 rationale): placing theme in React Context vs putting cart in React Context — criteria: update frequency and re-render scope (Context has no selective subscription, so every consumer re-renders on any value change)
  - E2E structure: single role-based spec `e2e/shop.spec.ts` vs Page Object Model classes — criteria: avoiding unnecessary abstraction for 4 user journeys, deterministic API stubbing via `page.route()`
- **Decision & justification:**
  - Selected **Zustand** because it avoids `<Provider>` and action-creator boilerplate, provides `persist` middleware out of the box for `localStorage`, supports fine-grained selector subscriptions, and pairs naturally with TanStack Query in Task 4.
  - Designed `useShopStore` with `products` (fetched from FakeStore API with local fallback) and `cart` (`items`, `addToCart`, `removeFromCart`, `updateQuantity`), persisting only `cart` via `partialize`.
  - Placed **theme (`light` / `dark`) in React Context (`ThemeContext`)** and **cart in Zustand store**: theme toggles infrequently and affects the entire app root (`document.documentElement.dataset.theme`), whereas cart items and quantities change frequently—putting cart in Context would re-render the entire product catalog on every quantity click, while Zustand selectors update only subscribed cart components.
  - Organized E2E tests in `e2e/shop.spec.ts` covering add-to-cart, quantity updates, cart persistence across route navigation and reload, and theme toggling.
- **Concepts explained:** lack of selective subscriptions in React Context vs selector-based subscriptions in Zustand, immutable state updates without direct mutation, `persist` middleware with `partialize`, and controlled DOM attribute synchronization (`dataset.theme`) inside `useEffect`
- **TODO:** install `zustand` and `react-router`, create product types/data, `ThemeContext`, and `useShopStore`
- **Skills used:** /options, /log-decision

## 2026-12-09 — Implementing Mini-Shop UI Components and Unit Test Plan

- **Did:** Implemented `ThemeContext` + `useTheme`, `Header` with theme toggle, `ProductsPage`, `AboutPage`, and `CartSummary` with selective Zustand subscriptions and `localStorage` persistence; designed unit tests for `useShopStore` and `App` user flows
- **Options considered:** testing Zustand store actions directly vs testing only through rendered UI — criteria: isolating pure state transitions (`addToCart`, `updateQuantity`, API fallback) from UI interactions while verifying `ThemeContext` DOM sync and cross-route cart persistence in integration tests
- **Decision & justification:** combine direct unit tests for `useShopStore` (`src/store/useShopStore.test.ts`) with integration tests via `MemoryRouter` and `ThemeProvider` (`src/App.test.tsx`), resetting `localStorage` and store state in `beforeEach` and mocking `globalThis.fetch`
- **Concepts explained:** testing Zustand stores by resetting state via `useShopStore.setState`, verifying `document.documentElement.dataset.theme` updates in React Testing Library, and mocking `fetch` without external network calls
- **TODO:** write `src/store/useShopStore.test.ts` and `src/App.test.tsx`, verify ≥80% coverage, and write Playwright E2E specs (`e2e/shop.spec.ts`)
- **Skills used:** /log-decision

## 2026-12-09 — Completing Playwright E2E Tests and Final Verification

- **Did:** Implemented Playwright E2E tests (`e2e/shop.spec.ts`) covering add-to-cart, quantity updates, cart persistence across navigation and page reload (`localStorage`), and light/dark theme toggling against `pnpm preview`, plus added `public/_redirects` for SPA routing fallback
- **Options considered:** none (executed previously logged E2E scope and inline role-based spec structure decisions)
- **Decision & justification:** stubbed `**/products**` via `page.route()` in Playwright so E2E tests run fast and deterministically against the built preview bundle without external FakeStore API dependencies
- **Concepts explained:** verifying `localStorage` persistence across `page.reload()` and route transitions in Playwright, asserting root `data-theme` attribute changes (`toHaveAttribute`), and SPA fallback routing on static hosts
- **TODO:** deploy `state-management_faratora` to Netlify and open a Pull Request into the `state-management` branch
- **Skills used:** /log-decision

## 2026-12-19 — Implementing Real Playwright E2E Specs and Full Verification

- **Did:** Replaced `e2e/example.spec.ts` smoke test with `e2e/shop.spec.ts` covering four user journeys: add-to-cart, quantity change with total recalculation, cart persistence across route navigation and `page.reload()`, and light/dark theme toggle via `data-theme` on `<html>`; added `.github/workflows/playwright.yml` CI workflow; updated `.gitignore` for Playwright artifacts
- **Options considered:** E2E structure — single role-based spec `e2e/shop.spec.ts` vs Page Object Model classes — criteria: avoiding unnecessary abstraction for 4 user journeys, deterministic API stubbing via `page.route()` (decision previously logged 2026-12-09)
- **Decision & justification:** stubbed `**/products**` via `page.route()` so E2E tests run fast and deterministically against the built preview bundle without external FakeStore API dependencies; guarded `localStorage.clear()` with a `sessionStorage` flag so `page.reload()` does not wipe cart/theme mid-test
- **Concepts explained:** verifying `localStorage` persistence across `page.reload()` and route transitions, asserting root `data-theme` attribute changes (`toHaveAttribute`), strict-mode locators (single-element targeting), and Playwright `addInitScript` for pre-load storage setup
- **TODO:** deploy `state-management_faratora` to Netlify and open a Pull Request into the `state-management` branch
- **Skills used:** /log-decision
