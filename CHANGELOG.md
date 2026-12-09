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
