# CHANGELOG — Weather Dashboard (Task 1, Functional Components)

## Timeline

- **2026-12-08** — архитектура: `useReducer`, `useLocalStorage`, API-слой Open-Meteo, декомпозиция UI, подъём состояния в `App`.
- **2026-12-09** — `ErrorBoundary` + `BuggyTrigger`, стратегия тестирования, unit/integration-тесты (Vitest + RTL).
- **2026-12-10** — закрытие branch coverage в `weatherFormat.ts`, замена `Date.now()` на `useRef`-счётчик, фикс inline-комментариев под Oxlint.

## Decision log

### 2026-12-08 — Choosing useReducer for SavedLocation[]

- **Did:** Defined the state management approach for the saved locations collection with per-item fetch statuses
- **Options considered:** useState (array + setter) vs useReducer (state + dispatch) — criteria: mutation consistency, per-item FSM, test isolation, code size, debugging; reading: docs/hooks.md (Basic Hooks, Advanced Hooks)
- **Decision & justification:** useReducer — each item has its own finite state machine, and I want to test state transitions independently from components
- **Concepts explained:** differences in managing complex state with a per-item finite state machine
- **TODO (revised 2026-12-08):** ~~implement a reducer with add/remove/refetch/setStatus actions~~ → see next entry: merged `refetch` + `setStatus('loading')` into `refetchStart`
- **Skills used:** /options, /log-decision

### 2026-12-08 — Designing Reducer Actions and Initial Scaffolding

- **Did:** Designed the action set for `savedLocationsReducer` (`add`, `remove`, `refetchStart`, `fetchSuccess`, `fetchError`) and fixed linter/formatter issues in the starter files
- **Options considered:** flat `setStatus` + separate `refetch` vs semantic actions merging `refetchStart` with the `loading` transition — criteria: storing `weather`/`error` on status updates, avoiding an extra intermediate render before `useEffect`
- **Decision & justification:** merged `refetch` and loading initiation into a single `refetchStart` action (sets `status: 'loading'` and clears `error`), and separated `fetchSuccess` and `fetchError` to pass `WeatherData` and error messages
- **Concepts explained:** modeling actions as events in a pure reducer and separating synchronous state transitions from side effects in `useEffect`
- **Renamed later:** `fetchSuccess` → `refetchSuccess`, `fetchError` → `refetchError` for consistency with `refetchStart`
- **TODO:** implement the custom `useLocalStorage` hook (Decision point 2) and connect it to `useReducer`
- **Skills used:** /log-decision

### 2026-12-08 — Choosing a Custom useLocalStorage Hook for Persistence

- **Did:** Defined the persistence architecture for saved locations in `localStorage` and designed a generic `useLocalStorage<T>` hook
- **Options considered:** inline `localStorage` read/write inside a component vs a reusable custom `useLocalStorage<T>` hook — criteria: reusability, encapsulation of serialization and error handling (`JSON.parse`, `QuotaExceededError`), isolated testing, compliance with Feature 5
- **Decision & justification:** extract persistence into a dedicated custom `useLocalStorage<T>` hook with lazy initialization and functional update support, since browser storage logic does not belong in UI components and should be tested independently
- **Concepts explained:** lazy initialization in `useState`, handling `localStorage` exceptions, functional setters `(prev: T) => T` to prevent stale closures
- **TODO:** implement `src/hooks/useLocalStorage.ts` and connect it with `savedLocationsReducer`
- **Skills used:** /options, /log-decision

### 2026-12-08 — Implementing useLocalStorage and Extracting the API Layer (Open-Meteo)

- **Did:** Implemented the custom `useLocalStorage<T>` hook with functional updates and designed a dedicated `src/api/weatherApi.ts` module for geocoding and weather fetching
- **Options considered:** network calls inside components via `useCallback` vs a dedicated API module with `AbortSignal` — criteria: reuse across search and list items, cancelling stale requests, clean components, and easy mocking in tests
- **Decision & justification:** extracted `searchCity` and `fetchWeather` into `src/api/weatherApi.ts`, always requesting temperature in Celsius (`tempC`) and converting to Fahrenheit only at render time based on the location's `units`
- **Concepts explained:** preventing stale closures in custom hooks via functional setters `setState(prev => ...)`, using `AbortSignal` in `fetch`, and separating data storage (`tempC`) from presentation (`metric`/`imperial`)
- **TODO:** write `src/api/weatherApi.ts`, split `SavedLocationsList` into a list and a `SavedLocationItem` card with `AbortController` in `useEffect`
- **Skills used:** /log-decision

### 2026-12-08 — Designing UI Composition and Lifting State to App

- **Did:** Designed the UI decomposition into components (`SearchBar`, `WeatherCard`, `SavedLocationsList`, `SavedLocationItem`) and established `App` as the single source of state
- **Options considered:** local `useReducer` inside `SavedLocationsList` vs lifting `locations` (via `useLocalStorage` + `savedLocationsReducer`) to `App` — criteria: sharing data between the search result card and the saved locations list, isolating `useEffect` per item, Oxlint line limit (`max-lines-per-function`)
- **Decision & justification:** lifted `locations` state to `App` so `WeatherCard` can add found cities to saved locations, while `SavedLocationItem` runs its own `useEffect` with `AbortController` only when its own `status === 'loading'` without restarting sibling requests
- **Concepts explained:** lifting state up in React, decomposing lists to isolate side effects and keep functions below complexity thresholds
- **TODO:** implement `SearchBar`, `WeatherCard`, extract `SavedLocationItem`, and wire them in `src/App.tsx`
- **Skills used:** /log-decision

### 2026-12-08 — Implementing UI Components and Assembling the Main Screen in App

- **Did:** Implemented `SearchBar`, `WeatherCard`, `SavedLocationItem`, refactored `SavedLocationsList` into a presentational list, and assembled the app in `src/App.tsx` using custom hooks `useSavedLocations` and `useWeatherSearch`
- **Options considered:** a single `useEffect` over the whole locations array vs an isolated `useEffect` with `AbortController` inside `SavedLocationItem`, and setting loading state inside `useEffect` vs in the event handler — criteria: avoiding duplicate requests, complying with React 19 `set-state-in-effect` rule and Oxlint `max-lines-per-function` limit
- **Decision & justification:** placed `useEffect` with `AbortController` inside `SavedLocationItem`, extracted search logic into `useWeatherSearch` setting `'loading'` in the `startSearch` event handler, and managed the saved list via `useSavedLocations`
- **Concepts explained:** effect cleanup with `AbortController`, avoiding cascading renders (`set-state-in-effect`), using semantic `<output>` instead of `role="status"`
- **TODO:** implement `ErrorBoundary` (Feature 7) with a test error trigger button and write unit tests (Feature 8)
- **Skills used:** /log-decision

### 2026-12-09 — Implementing ErrorBoundary and Test Error Trigger

- **Did:** Implemented the class-based `ErrorBoundary` component with fallback UI and a reset button, along with `BuggyTrigger` to demonstrate catching render errors
- **Options considered:** throwing an error directly inside `onClick` vs updating state to throw during the next render — criteria: how React Error Boundaries work (they only catch errors during rendering, lifecycle methods, and constructors of child components)
- **Decision & justification:** extracted the trigger into `BuggyTrigger`, where clicking sets `shouldThrow` to `true` and throws an `Error` on render, while `ErrorBoundary` logs the error in `componentDidCatch` and renders fallback UI with recovery
- **Concepts explained:** scope and limitations of React Error Boundaries, `getDerivedStateFromError` and `componentDidCatch` lifecycles, and why `ErrorBoundary` remains a class component
- **TODO:** discuss and log the testing strategy (Decision Point 3) before writing unit tests (Feature 8)
- **Skills used:** /log-decision

### 2026-12-09 — Choosing Testing Strategy (Decision Point 3)

- **Did:** Defined the testing strategy before writing unit and integration tests (Feature 8)
- **Options considered:** testing implementation details (internal state, DOM tag structure, CSS classes) vs testing user-visible behavior and module contracts — criteria: resilience to refactoring, alignment with React Testing Library philosophy and Feature 8 requirements
- **Decision & justification:** test user flows through accessible roles and visible text (`getByRole`, `getByLabelText`, `findByText`) with network calls mocked at the `fetch` / API level, and test the reducer and `useLocalStorage` as pure input-to-output contracts
- **Concepts explained:** distinguishing user-visible behavior from implementation details in React Testing Library, mocking asynchronous requests without real network access
- **TODO:** write unit tests for `savedLocationsReducer`, `useLocalStorage`, `ErrorBoundary`, and components (`SearchBar`, `WeatherCard`, `SavedLocationsList`, `App`) targeting ≥80% statement coverage
- **Skills used:** /options, /log-decision

### 2026-12-09 — Implementing Unit and Integration Tests (Feature 8)

- **Did:** Wrote tests for `savedLocationsReducer`, `useLocalStorage`, `weatherApi`, and user workflows in `App` (searching in metric/imperial, saving, refetching, error handling, and `ErrorBoundary` recovery)
- **Options considered:** real network calls vs mocking `globalThis.fetch` via `vi.spyOn` — criteria: deterministic test execution, testing error and empty response branches, meeting Feature 8 requirement (no real network in tests)
- **Decision & justification:** mocked `globalThis.fetch` at the Open-Meteo response level, covering the full `idle → loading → success/error` lifecycle and exceeding the ≥80% statements / ≥50% branches, functions, and lines coverage thresholds
- **Concepts explained:** mocking global `fetch` in Vitest (`mockResolvedValueOnce`), testing custom hooks with `renderHook` and `act`, asynchronous queries (`findByText` / `findByRole`) in React Testing Library
- **TODO:** verify production build (`pnpm build`), deploy the application, and open a Pull Request into the `functional-components` branch
- **Skills used:** /log-decision

### 2026-12-10 — Closing Branch Coverage in weatherFormat

- **Did:** Added tests for `formatTemp` (metric + imperial, zero and negative values, `-40°C = -40°F`) and `getWeatherLabel` (known code, unknown-code fallback `Code N`, dynamic check over every `WEATHER_LABELS` entry)
- **Options considered:** test only happy-path metric values vs cover both branches of the `units` ternary and the `??` fallback — criteria: meeting the `branches >= 50%` requirement, removing yellow spots in the HTML coverage report
- **Decision & justification:** covered both branches of each ternary and `??`, plus boundary cases, so `weatherFormat.ts` reports 100% branch coverage; project branch coverage rose from 78.49% to 81.72%
- **Concepts explained:** how the v8 provider counts ternaries, `if/else`, and `??` as separate branches; why `toFixed(1)` changes expected strings (`20.4°C`, `0.0°C`, `-40.0°F`)
- **TODO:** none
- **Skills used:** /log-decision

### 2026-12-10 — Replacing Date.now() id with useRef counter in useWeatherSearch

- **Did:** Switched `SearchQuery.id` generation from `Date.now()` to an incrementing `useRef` counter, ensuring effect re-runs even on rapid repeated searches with identical city
- **Options considered:** `crypto.randomUUID()` (string, globally unique, needs secure context, harder to mock in tests) vs `useRef` counter (numeric, deterministic in tests, no type change, environment-agnostic) — criteria: collision risk, type churn, test determinism, environment support
- **Decision & justification:** useRef counter — deterministic in tests (1, 2, 3...), no type change needed, works in any environment, and semantically represents "attempt number" rather than an entity identifier
- **Concepts explained:** React 18+ automatic batching of `setSearch`/`setQuery`, and why a stable identity value is needed to force `useEffect` re-runs
- **TODO:** none
- **Skills used:** /options, /log-decision

### 2026-12-16 — useReducer decision vs actual usage

- **Did:** Recorded that `useReducer` (the React hook) is not used directly in the code; instead `savedLocationsReducer` is invoked as a pure function inside `useLocalStorage`'s functional setter in `useSavedLocations.ts`. Also removed the unused `init` action and `initialState` export from the reducer. Removed the duplicate `CHANGELOG_RU.md` copy so `CHANGELOG.md` is the single append-only log.
- **Options considered:** use the `useReducer` hook directly in `useSavedLocations` vs keep the reducer as a pure function called from `useLocalStorage`'s setter — criteria: persistence via `useLocalStorage` already owns state, hook would add an extra indirection, pure function is easier to unit-test in isolation
- **Decision & justification:** keep `savedLocationsReducer` as a pure function called inside `useLocalStorage` setter — the decision log originally said `useReducer`, but the implementation uses `useLocalStorage` as the state owner with the reducer as a pure transition function; recording the change and reason
- **Concepts explained:** reducer as pure transition function vs `useReducer` hook; functional updater pattern in `useLocalStorage`
- **TODO:** none
- **Skills used:** /log-decision

## AI assistant usage

- **Tooling:** DeepSeek Chat.
- **Where AI helped:** boilerplate for Vitest config and test skeletons, syntax reminders for `useReducer` dispatch typing, initial drafts of commit messages.
- **Where I decided myself (rejected AI suggestions):**
  - **State:** AI proposed `zustand` for the saved locations; rejected — `useReducer` + `useLocalStorage` is enough for a single-screen dashboard, and `zustand` would have been an unjustified dependency.
  - **Routing:** AI suggested `react-router`; rejected — SPA with a single route, no need.
  - **Network layer:** AI's first draft used bare `fetch` inside `useEffect` without `AbortController`; replaced with `AbortSignal` cleanup to prevent race conditions.
  - **Error trigger:** AI proposed throwing directly in `onClick`; rejected after checking React docs — Error Boundaries do not catch event-handler errors, so I used the `BuggyTrigger` render-throw pattern.
  - **Types:** AI used `any` in the API adapter; replaced with explicit `WeatherData` / `SavedLocation` interfaces.
  - **Search id:** AI proposed `crypto.randomUUID()` for `SearchQuery.id`; rejected — a `useRef` counter is deterministic in tests and does not require a secure context.
- **AI code verification:** every generated fragment was run through `oxlint`, `tsc --noEmit`, and the Vitest suite; logic of `formatTemp` (rounding, negative temperatures, `-0.0`) was reviewed manually.
- **Sensitive data:** no API keys, tokens, `.env` contents, or private prompts are stored in this log or in the repository.
