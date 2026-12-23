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

## 2026-12-23 — Review Fixes: Memoized Theme Value, Cart Selectors, Error State, Stronger Tests

- **Did:** Addressed findings from a full task review: memoized the `ThemeContext` value (`useMemo` + `useCallback`), extracted derived cart selectors (`selectCartItems`, `selectCartCount`, `selectCartTotal`) and used them in `CartSummary`, changed the products API error path to `status: 'failed'` with a visible fallback alert and `Retry` button, expanded unit/integration tests (9 tests in `useShopStore.test.ts`, 4 in `ThemeContext.test.tsx`, 3 in `App.test.tsx` — 16 total), moved shared `ThemeContext` test hooks to the file root, scoped `role="alert"` to the error message only so the `Retry` button is not announced as part of the alert, added an E2E scenario for the API error + retry flow, strengthened Playwright assertions (exact cart counts, totals, stored cart payload, persisted theme) and removed the redundant `playwright.yml` workflow (the `ci.yml` `e2e` job already covers it)
- **Options considered:**
  - API failure UX: keep silent fallback to the local catalog vs show an alert with a `Retry` action while still rendering the fallback catalog — criteria: mentor edge-case checklist mentions product loading **and error** states, so the failure should be visible and recoverable
  - Derived cart state: compute totals inline in `CartSummary` vs export pure selectors from the store — criteria: selectors are testable in isolation, reusable, and demonstrate selector-based subscriptions
  - `ThemeContext` value: inline object literal vs `useMemo` + `useCallback` — criteria: stable context value avoids unnecessary consumer re-renders and is a required mentor-review talking point
- **Decision & justification:** я оставил фолбэк-каталог, но сделал ошибку API видимой: статус `failed`, сообщение и кнопка `Retry`, чтобы пользователь понимал, что товары локальные, и мог повторить запрос. Счётчик и сумму корзины вынес в чистые селекторы и читаю их через `useShopStore(selector)` — так их можно тестировать отдельно и не дублировать расчёты в компоненте. Значение `ThemeContext` обернул в `useMemo`, а `toggleTheme` — в `useCallback`: объект контекста меняется только вместе с темой, поэтому лишних перерисовок потребителей нет
- **Concepts explained:** derived state via selectors, Context value memoization, Zustand `persist` partialize/rehydration behavior on corrupted JSON, concurrent-call guard in async store actions, and role-based Playwright assertions with user-visible outcomes
- **TODO:** commit and push `state-management_faratora`, deploy the app to Netlify (with SPA redirects), and open a Pull Request into `state-management` with the standard template description and live link
- **Skills used:** /review, /e2e-review

## AI-assistant usage

- AI (OpenCode) was used for a code review against the Task 3 spec and mentor checklist, then to prepare the follow-up refactoring and test updates listed in the 2026-12-23 entry.
- Architectural decisions (Zustand, store shape, Context-vs-store split, E2E scope) and their justifications are recorded in the earlier entries by the student.
- No API keys, credentials, tokens, or personal/sensitive data were shared with the AI assistant.
