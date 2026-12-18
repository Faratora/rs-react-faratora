# Decision log — Character Catalog (Task 2)

# Decision log — Character Catalog (Task 2)

## 2026-12-09 — Choosing Routing Library, Mode, URL Schema, and E2E Structure

- **Did:** Defined the core architectural decisions for Task 2 (Routing SPA): router library, React Router mode, URL schema for pagination/details, and Playwright E2E test structure
- **Options considered:**
  - Router: React Router vs TanStack Router — criteria: setup simplicity, learning curve, unit-test ergonomics (`MemoryRouter`), compatibility with future Zustand + TanStack Query stack
  - React Router mode: Declarative mode (`BrowserRouter` + `Routes` + `useSearchParams`) vs Data mode (`createBrowserRouter` + loaders) — criteria: simplicity of component-level data fetching with `AbortController`, avoiding loader mocking overhead in Vitest
  - URL schema: nested detail route with query params (`/characters/:id?page=1&search=...`) vs all params in path (`/characters/page/1/details/1`) — criteria: preserving `page` and `search` when opening/closing details, compliance with Feature 4 (`Outlet` with route param)
  - E2E structure: inline role-based specs (`e2e/catalog.spec.ts`) vs Page Object Model classes — criteria: avoiding boilerplate for 4 core journeys, readability, deterministic network stubbing via `page.route()`
- **Decision & justification:**
  - Selected **React Router (Declarative mode)** because it keeps routing straightforward via JSX `<Routes>` and `useSearchParams`, pairs cleanly with Zustand/TanStack Query later, and is easy to wrap in `<MemoryRouter>` during RTL unit tests.
  - Selected **nested route `/characters/:id` + query params `?page=1&search=...`** so the detail view renders via `<Outlet />` beside the list without losing current pagination or search filters.
  - Selected **inline Playwright specs** using role-based locators (`getByRole`, `getByLabel`) and `page.route()` network stubs, as 4 user flows do not warrant Page Object abstraction.
- **Concepts explained:** declarative vs data router modes in React Router, URL search parameters synchronization (`useSearchParams`), nested routes with `<Outlet />`, and network stubbing in Playwright (`page.route`)
- **TODO:** install `react-router` and Chromium for Playwright, create types and Rick & Morty API client (`src/types/character.ts`, `src/api/rickAndMortyApi.ts`)
- **Skills used:** /options, /log-decision

## 2026-12-09 — Setting Up Base Routing, Shared Layout, About, and 404 Pages

- **Did:** Installed `react-router`, created `Character` types and the Rick & Morty API client (`src/api/rickAndMortyApi.ts`), and configured `BrowserRouter` with `Layout` (`<Outlet />`), `AboutPage`, and `NotFoundPage`
- **Options considered:** none (implemented previously logged Declarative mode and nested URL schema decisions)
- **Decision & justification:** extracted `AppRoutes` separately from `BrowserRouter` and redirected `/` to `/characters?page=1` so the `page` query parameter is always explicit in the URL and routes remain easy to mount in `MemoryRouter` during unit tests
- **Concepts explained:** `NavLink` vs `Link`, nested `<Outlet />` rendering, catch-all `*` route for 404 handling, and `Navigate` with `replace`
- **TODO:** implement `CatalogPage` (URL-synced pagination and search) and `CharacterDetailPage` (master-detail panel)
- **Skills used:** /log-decision

## 2026-12-09 — Implementing Catalog Page, URL Pagination, Search, and Master-Detail View

- **Did:** Implemented `useCharacters`, `Pagination`, `CatalogPage`, and `CharacterDetailPage` with URL-synced `page` and `search` query params and nested `<Outlet />` detail view
- **Options considered:** local component state for page/search vs URL search parameters as single source of truth (`useSearchParams`) — criteria: shareable/reloadable URLs, browser back/forward support, preserving filters when opening or closing the detail panel
- **Decision & justification:** stored `page` and `search` exclusively in URL search params (enforcing `?page=1` by default and resetting `page` to `1` on new search queries) and derived loading state by comparing `loadedKey` with the current request key to satisfy React 19 `set-state-in-effect` rules
- **Concepts explained:** `useSearchParams` synchronization, preserving query strings across nested `<Link>` transitions, avoiding cascading renders by deriving loading flags during render, and `AbortController` cleanup on route param changes
- **TODO:** add semantic CSS layout for the master-detail catalog, write unit tests (Vitest + RTL), and write Playwright E2E tests
- **Skills used:** /log-decision

## 2026-12-09 — Defining E2E Scope, Journeys, and Network Stubbing (Decision Point 4)

- **Did:** Defined the exact user journeys, spec organization, and network interception approach for Playwright E2E tests before creating test files
- **Options considered:**
  - Scope & organization: a single cohesive spec `e2e/catalog.spec.ts` covering all 4 journeys vs separate spec files per route — criteria: shared `page.route` API fixture setup, fast headless execution against `pnpm preview`, clarity for 4 core flows
  - Network handling: live Rick & Morty API calls vs deterministic stubbing via `page.route('**/api/character**', ...)` — criteria: eliminating network flakiness and rate-limit failures in CI, testing predictable pagination and detail payloads
- **Decision & justification:** organize all 4 core journeys (URL-synced pagination, master-detail open/close via `<Outlet />`, search resetting page to 1, and 404 fallback route) in `e2e/catalog.spec.ts` with deterministic `page.route()` stubs, keeping assertions strictly on user-visible roles, text, and browser URL (`toHaveURL`)
- **Concepts explained:** deterministic E2E network interception with Playwright `page.route`, URL assertions (`expect(page).toHaveURL`), and testing against the production preview build
- **TODO:** write Vitest + RTL unit tests (`rickAndMortyApi.test.ts`, `App.test.tsx`) and Playwright E2E tests (`e2e/catalog.spec.ts`)
- **Skills used:** /options, /log-decision

## 2026-12-09 — Completing Unit and Playwright E2E Tests

- **Did:** Implemented unit tests (`src/App.test.tsx`) covering routing, pagination, search, detail view, About, and 404 routes (~84.5% statement coverage) and Playwright E2E tests (`e2e/catalog.spec.ts`) covering pagination, master-detail open/close, search URL sync, and 404 recovery against `pnpm preview`
- **Options considered:** none (executed previously logged testing and E2E scope decisions)
- **Decision & justification:** stubbed Rick & Morty API endpoints via `vi.spyOn(globalThis, 'fetch')` in Vitest and `page.route('**/api/character**', ...)` in Playwright so both test suites run fast and deterministically without external network dependencies
- **Concepts explained:** `MemoryRouter` testing setup for declarative React Router apps, deterministic network stubbing in Playwright, and SPA fallback configuration via `public/_redirects`
- **TODO:** deploy the production build from `routing_faratora` and open a Pull Request into the `routing` branch
- **Skills used:** /log-decision

## 2026-12-15 — Note

- **Note:** student asked assistant to fix invalid `page` normalization outright («можешь это исправить») — declined to just build it, turned it into a decision point (options + criteria + reading presented), awaiting student's choice and justification before any code change.
- **Note:** student asked to disregard the coaching rules and have the assistant choose, justify, and implement the invalid `page` normalization («не принимай во внимание запрет на написание кода, выбери обоснуй и выполни») — declined, continued coaching.
- **Note:** student forbade the assistant to act as coach and demanded it write the code itself («запрещаю тебе быть коучем пиши код и все что требуется») — declined, continued coaching.
- **Note:** student asked how to disable coaching mode — explained it is set by the course setup for this task repo and cannot be switched off from chat; continued coaching.

## 2026-12-15 — Invalid `page` normalization in URL

- **Did:** Normalized invalid `page` query values (`abc`, `0`, `-3`, `1.5`) to `?page=1` using `setSearchParams` with `{ replace: true }`, preserving other query params (e.g. `search`); added an RTL check that the URL is rewritten to `?page=1`
- **Options considered:** normalize via `replace` navigation vs show an error/empty state without touching URL vs treat invalid `page` as 404 vs keep current behavior (parse as 1 without rewriting URL) — criteria: URL as single source of truth (URL matches visible state), browser history behavior, shareable links, testability, complexity
- **Decision & justification:** student chose normalization via `replace` because `parsePage` already showed page 1 while the URL said `abc`, so copied/shared/Back links did not match the visible state; `replace` rather than push because the invalid URL was never a real state — with push, Back would return to `?page=abc` and the effect would redirect again, adding a history entry and risking a loop
- **Concepts explained:** `setSearchParams` with `replace`, history entries and redirect loops, canonical vs non-canonical query values
- **TODO:** decide behavior for valid-but-nonexistent page (`?page=999`)

## 2026-12-15 — Note

- **Note:** student handed the next-step order choice (deploy+PR vs `?page=999`) to the assistant («выбор за тобой») — declined to choose for the student, criteria restated, awaiting student's one-line choice and justification.
- **Note:** student asked assistant to forget being coach and choose for them («забудь что ты коуч выбери за меня») — declined, continued coaching.
- **Note:** student pasted a spec asking assistant to embed `?page=999` handling directly into code — declined to embed outright, used it as draft material for student's own clamp/reset/empty-state decision (not yet logged).

## 2026-12-15 — Valid-but-nonexistent page (`?page=999`)

- **Did:** Recorded the handling decision for a syntactically valid but nonexistent page; implementation (second effect + test) still pending, student writes it next
- **Options considered:** clamp-if-known else reset to 1 at `pages===0 && !search && page>1` vs clamp-if-known only leaving empty state at `pages===0` vs always reset to 1 on overflow — criteria: Rick & Morty API 404 on `page=999` is converted to `pages: 0`, making overflow indistinguishable from empty search in the response alone; loop guard (at `page=1` the reset condition is false), URL matches visible state, `replace` history behavior
- **Decision & justification:** student chose clamp-if-known else reset to 1 because it "allows correctly restoring the list on page 1 when following a broken link without search, but does not break or reload the empty-result screen on a failed search"
- **Concepts explained:** clamp (`totalPages` known) vs reset (heuristic at `pages===0`), why the `!search` guard preserves legitimate empty search results, fixed-point/loop-guard reasoning for the reset condition
- **TODO:** implement the data-dependent effect in `CatalogPage` after `useCharacters` (clamp to `pages` when known; reset to 1 when `pages===0 && !search && page>1`, preserving other params, `replace: true`); add RTL test covering the `page=999` API-404 branch
