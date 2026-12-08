# Decision log — Weather Dashboard (Task 1)

## 2026-12-08 — State management choice (useState vs useReducer)

- **Did:** Chose `useReducer` for the saved-locations collection + per-item fetch lifecycle.
- **Options considered:** `useState` (inline setState for add/remove/refetch) vs `useReducer` (single reducer handling ADD, REMOVE, FETCH_START, FETCH_SUCCESS, FETCH_FAILURE). Reading: `docs/hooks.md` → Basic Hooks (`useState`) and Advanced Hooks (`useReducer`).
- **Decision & justification:** Chose `useReducer` because the per-item fetch lifecycle (`idle → loading → success/error`) plus add/remove needs a single source of truth to stay consistent; logic stays pure and testable in isolation.
- **Concepts explained:** reducer centralises state transitions, avoids scattered setState calls across multiple locations.
- **TODO:** implement reducer, wire into App, add tests.

## 2026-12-08 — Custom hook boundary

- **Did:** Extracted `useLocalStorage` for persistence and `useWeather` for fetch-with-useEffect.
- **Options considered:** keep persistence/fetch inline in components vs custom hooks. Reading: `docs/hooks.md` → Custom Hooks.
- **Decision & justification:** Custom hooks win — reusability and testability; `useLocalStorage` isolates serialization logic, `useWeather` isolates effect/abort cleanup.
- **Concepts explained:** custom hook = plain function using other hooks, returns derived state/handlers.
- **TODO:** implement hooks, wire into components.

## 2026-12-08 — Test strategy

- **Did:** Decided to test user-visible behavior (rendered output, user interactions via userEvent) rather than internal state shape.
- **Options considered:** test internal reducer calls directly vs test component behavior through DOM. Reading: `docs/README.md` → Testing (Vitest/RTL).
- **Decision & justification:** Behavior-first with RTL + userEvent; mock all network calls (Vitest vi.fn); reducer unit-tested separately for pure logic.
- **Concepts explained:** avoid asserting on implementation details; assert on what the user sees.
- **TODO:** write component, hook, and reducer tests; reach coverage thresholds.

## 2026-12-08 — Implementation complete

- **Did:** Implemented all 8 features: project setup, search + units selector, fetch/loading/error, saved locations (add/remove/refetch), useLocalStorage persistence, useEffect fetching with abort cleanup, Error Boundary with test trigger, and Vitest + RTL tests.
- **Files created:** `src/types.ts`, `src/locationsReducer.ts`, `src/useLocalStorage.ts`, `src/useWeather.ts`, `src/components/{ErrorBoundary,SearchBar,WeatherCard,LocationItem,SavedLocations}.tsx`, `src/App.tsx`, plus test files for each.
- **Verification:** `pnpm test` — 19/19 passing. `pnpm lint` — no errors (warnings only). `pnpm format` — clean. `pnpm build` — typecheck + build pass. Coverage: statements 81.18%, branches 58.87%, functions 80.85%, lines 82.72% — all above thresholds.
- **Bug fixed:** hydration effect re-added removed locations because `persistedLocations` was stale; fixed by running hydration once on mount with `hydratedRef` guard.
- **Bug fixed:** `set-state-in-effect` lint error in `useWeather` — wrapped `refetch()` in `setTimeout(..., 0)` with cleanup.
- **TODO:** commit, open PR into `functional-components`, deploy app (GitHub Pages/Netlify/Vercel) and add link to PR description.
