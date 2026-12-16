# Decision log — Character Catalog (Task 2)

## 2026-12-16 — Router choice: React Router, declarative mode

- **Did:** First two decision points of Task 2 resolved before any implementation. Baseline verified green: `pnpm test` 1 passed, `pnpm lint` 0/0, `pnpm format` clean, Playwright installed.
- **Options considered:** Router — React Router vs TanStack Router; mode (if React Router) — declarative (`<BrowserRouter>` + `<Routes>`) vs data mode (`createBrowserRouter` + loaders). Criteria weighed: API needed (nested layouts via `Outlet`, route params, search params), data-loading model, learning cost/bundle, ecosystem maturity, fit with later state/query choices. Reading: `docs/router.md` (official React Router links) + TanStack official docs (linked from TASK.md).
- **Decision & justification:** Chose **React Router** — student's own words: it's the market standard, a pragmatic choice, and he doesn't want an unknown new solution whose future popularity is uncertain. Within React Router chose **declarative mode** — student's words: the most popular format, easier to test, and pagination/search can be driven via `useSearchParams`.
- **Concepts explained:** Declarative mode = routes declared as JSX (`<Routes><Route .../></Routes>`) inside `<BrowserRouter>`; data mode = router created via `createBrowserRouter` with loader/action functions. Both support `Outlet` and the same hooks.
- **TODO:** Phase 1 — install `react-router-dom`, configure `<BrowserRouter>` + layout with `<Outlet/>` + nav (Catalog/About), stub pages for list/about/404.
