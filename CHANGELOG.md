# Decision log — GitHub Explorer (Task 4)

## 2026-12-24 — Query Library Choice: TanStack Query (paired with Zustand from Task 3)

- **Did:** Reviewed the Task 3 decision log (`state-management_faratora`) and chose the query library for Task 4 consistent with it: the Task 3 state library was **Zustand**, so the Task 4 query library is **TanStack Query**
- **Options considered:**
  - RTK Query vs TanStack Query — criteria: the course pairing rule (Redux Toolkit → RTK Query, Zustand → TanStack Query), relationship to the Task 3 state layer, caching/TTL and invalidation API, DevTools, learning curve, bundle size and boilerplate
  - RTK Query is tied to Redux Toolkit and would bring a Redux store alongside the Zustand store chosen in Task 3; TanStack Query is a standalone query client that plugs into React as hooks on top of the existing Zustand store
- **Decision & justification:** TanStack Query, because Task 3 chose Zustand (selected for avoiding `<Provider>`/action-creator boilerplate, built-in `persist` middleware, and selector subscriptions), and the Zustand → TanStack Query pairing keeps the Task 4 query layer consistent with that choice instead of adding Redux Toolkit for RTK Query. Trade-offs accepted: learning TanStack Query's own concepts (query keys, cache lifecycle, `staleTime`/`gcTime`, `useQuery`/`useMutation`, its own DevTools) in exchange for a standalone server-state cache that needs no global store and leaves the Zustand client-state architecture from Task 3 intact
- **Concepts explained:** client state vs server state, query keys as cache identity, configurable cache TTL via `staleTime` (and `gcTime`), `invalidateQueries` vs `refetch`, and why the query library is paired with the Task 3 state library
- **TODO:** install and configure TanStack Query (`QueryClientProvider` with an env-configurable cache TTL), then implement search + paginated results via query hooks
