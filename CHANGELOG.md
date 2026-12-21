# Decision log — Character Catalog (Task 2)

## 2026-12-16 — Router choice: React Router, declarative mode

- **Did:** First two decision points of Task 2 resolved before any implementation. Baseline verified green: `pnpm test` 1 passed, `pnpm lint` 0/0, `pnpm format` clean, Playwright installed.
- **Options considered:** Router — React Router vs TanStack Router; mode (if React Router) — declarative (`<BrowserRouter>` + `<Routes>`) vs data mode (`createBrowserRouter` + loaders). Criteria weighed: API needed (nested layouts via `Outlet`, route params, search params), data-loading model, learning cost/bundle, ecosystem maturity, fit with later state/query choices. Reading: `docs/router.md` (official React Router links) + TanStack official docs (linked from TASK.md).
- **Decision & justification:** Chose **React Router** — student's own words: it's the market standard, a pragmatic choice, and he doesn't want an unknown new solution whose future popularity is uncertain. Within React Router chose **declarative mode** — student's words: the most popular format, easier to test, and pagination/search can be driven via `useSearchParams`.
- **Concepts explained:** Declarative mode = routes declared as JSX (`<Routes><Route .../></Routes>`) inside `<BrowserRouter>`; data mode = router created via `createBrowserRouter` with loader/action functions. Both support `Outlet` and the same hooks.
- **TODO:** Phase 1 — install `react-router-dom`, configure `<BrowserRouter>` + layout with `<Outlet/>` + nav (Catalog/About), stub pages for list/about/404.

## 2026-12-16 — Feature 2 done: router + nested layout (TASK.md Feature 2)

- **Did:** `react-router-dom` installed; `main.tsx` wraps `<App/>` in `<BrowserRouter>`; `App.tsx` declares `<Routes>` with a pathless layout route (`Layout` with header nav + `<Outlet/>`) containing `index` → `CharacterListPage`, `about` → `AboutPage`, `*` → `NotFoundPage`. Fixed during review: removed a stray `/character-list` nav link (no such route → would 404); `App.test.tsx` now wraps `<App/>` in `<MemoryRouter>` since `App` requires router context. Verified: `pnpm test` 1 passed, `pnpm lint` 0/0, `pnpm format` clean. Commit `5d95287`.
- **Concepts explained:** Pathless layout route groups children into `Outlet`; `index` = `/`; `path="*"` = catch-all 404; `MemoryRouter` for tests (router in memory instead of browser URL).
- **TODO:** Before the list feature: decide the URL schema (decision point). Then Feature 3 — list + URL-synced pagination.

## 2026-12-16 — URL schema: hybrid (query for page/search, path for detail)

- **Did:** URL-schema decision point resolved before implementing the list/detail features.
- **Options considered:** A — everything in query params (`/?page=2&search=rick&character=123`); B — everything in path (`/page/2`, `/character/123`); C — hybrid: pagination+search in query (`/?page=2&search=rick`), selected character as nested route `/character/:id` rendered in the list's `Outlet`. Criteria: shareable links, back/forward, URL always matching visible state, what fits each entity (filters vs resource), fit with master-detail `Outlet`, testability. Reading: `docs/router.md` → Basic Routing ("URL values"), Hooks (`useSearchParams`, `useParams`).
- **Decision & justification:** Chose **C** — student's own words: the most natural option; Feature 4 (master-detail) fits into it perfectly, and filters are not lost when opening a card.
- **Concepts explained:** Query params suit list filters (they change the collection, not the resource); a path param suits the selected resource; nested route lets the detail render beside the list via `Outlet` while the list keeps its `?page`/`?search`.
- **TODO:** Feature 3 — character list with URL-synced pagination (`?page=N`, always present in URL even when 1, per TASK.md FAQ).

## 2026-12-16 — Feature 3: character list with URL-synced pagination

- **Did:** `src/api/rickAndMorty.ts` — `fetchCharacters(page, search, signal)`, empty/404 result → empty list (not an error), other failures throw. `CharacterListPage` reads `page`/`search` from `useSearchParams` (page lives ONLY in the URL), fetch effect on `[page, search]` with AbortController cleanup (same pattern as Task 1), default `?page=1` written with `replace: true`, Prev/Next buttons change only the URL via `setSearchParams` (preserving other params), cards are `<Link>` to `/character/:id` carrying the current query. Verified: `pnpm test` 1 passed, `pnpm lint` 0 errors (+1 `max-lines-per-function` warning on the page), `pnpm format` clean. Commits `07eff1b`, `5eb78fb`.
- **Concepts explained:** URL as source of truth — the component holds no `page` state; `setSearchParams` is what drives the effect; `replace: true` avoids history spam for the default param.
- **TODO:** Feature 5 — search control reflected in URL (`?search=...`), changing search resets page to 1. Then Feature 4 — master-detail via nested `/character/:id` route in the list's `Outlet`.

## 2026-12-16 — Feature 5: search reflected in the URL

- **Did:** `CharacterListPage` got a controlled search form; submit writes `setSearchParams({ search, page: '1' })` — changing search always resets the page to 1 (TASK.md requirement); clear button resets to `page=1` only. The existing fetch effect (deps `[page, search]`) refetches automatically. Verified: `pnpm test` 1 passed, `pnpm lint` 0 errors (+1 known warning), `pnpm format` clean. Commit `277989c`.
- **Concepts explained:** Form submit → URL update → effect refetch: the component never stores the query in state, only the input's draft does.
- **TODO:** Feature 4 — master-detail: nested route `character/:id` under `/`, detail panel rendered in the list's `<Outlet/>`, loading state, close control preserving `?page`/`?search`.

## 2026-12-16 — Feature 4: master-detail via nested route + Outlet

- **Did:** `CharacterDetails` type + `fetchCharacter(id, signal)` in the api layer; route tree changed to `path="/"` → `CharacterListPage` with child `character/:id` → `CharacterDetailPage` (URL `/character/5?page=2` keeps list mounted, detail renders in the list's `<Outlet/>`); detail page fetches by `useParams` id with AbortController cleanup, loading/error states, Close button via `navigate({ pathname: '/', search: location.search })` preserving filters; list layout uses flex so detail sits beside the list. Verified: `pnpm test` 1 passed, `pnpm lint` 0 errors (+2 warnings), `pnpm format` clean. Commit `da0e69c`.
- **Concepts explained:** A parent route with children renders both parent and matched child; `<Outlet/>` marks where the child goes; `useParams` reads path params, `useSearchParams` query params; closing = navigating to `/` with the same query string.
- **TODO:** Features 6+7 — fill in About (author info + RS School React course link) and 404 (message + link back). Then Feature 8 unit tests, Feature 9 Playwright E2E.

## 2026-12-16 — Features 6+7: About page content + 404 page

- **Did:** `AboutPage` filled with app description, author GitHub link and RS School React course link (external links via `<a target="_blank" rel="noreferrer">`, internal via `<Link>`); `NotFoundPage` (catch-all `path="*"`) shows 404 message + `<Link to="/">` back. Verified: unknown URLs render 404 on localhost; `/character/1avsd` correctly keeps the list and shows the fetch error inside the detail panel (route pattern matches any id — error-in-panel is the intended behavior, 404 is only for unknown routes). `pnpm test` 1 passed, `pnpm lint` 0 errors. Commit `9604279`.
- **Concepts explained:** External links use plain `<a>`; internal navigation must stay on router `Link` (penalty for bypassing the router); SPA fallback on dev/preview is automatic, GitHub Pages will need a 404.html trick at deploy time.
- **TODO:** Styling pass (student's own CSS commit), then Feature 8 unit tests (routing, pagination, detail; mocked network), Feature 9 Playwright E2E, deploy + PR into `routing`.

## 2026-12-16 — Catalog layout: detail aside beside the list (styling fix)

- **Did:** `CharacterListPage` wrapped in `<div className="catalog-layout">` (flex row), `<aside><Outlet/></aside>` moved out of the pagination block beside the list; `src/styles.css` created and imported in `main.tsx` (nav, card grid, aside panel, pagination, alert). Modal alternative was considered and rejected: Feature 4 requires the detail rendered via `Outlet` beside the list, so the fix was layout-only. Verified: `pnpm test` 1 passed, `pnpm lint` 0 errors. Commit `cb0af1a`.
- **TODO:** Feature 8 — unit tests for routing/pagination/detail with mocked network.

## 2026-12-16 — Feature 8, steps 1–3: App routing tests green, coverage already above thresholds

- **Did:** `src/App.test.tsx` rewritten: App rendered in `MemoryRouter` with `initialEntries`, api module mocked via `vi.mock('./api/rickAndMorty.ts')`, `UrlProbe` (useLocation) exposes current URL for assertions. 8 tests: list render + default `?page=1`, Next pagination changes URL + refetches with page 2, start at `/?page=2`, search writes `?search=rick&page=1` and resets page, About route, 404 route, card click opens detail in Outlet (`/character/1?page=1`), Close returns to list preserving query. Result: 8/8 pass; coverage already passes thresholds (statements 84.12%, branches 62.5%, functions 87.5%, lines 84.12% vs required 80/50/50/80). Commits `e9b7be0`, `a255d35`.
- **Concepts explained:** `MemoryRouter` + `initialEntries` for routing tests; `vi.mock` hoists; `vi.mocked` for typed mocks; `findBy*` for async UI after fetch; URL asserted via a probe component, not window.location.
- **TODO:** Step 4 — api-layer tests with `vi.stubGlobal('fetch')` (robustness; coverage already green). Then Feature 9 — Playwright E2E.

## 2026-12-16 — Feature 8, step 4: api tests added; coverage at 78.31% — just below the 80% bar

- **Did:** `src/api/rickAndMorty.test.ts` — 4 tests with `vi.stubGlobal('fetch')`. 12/12 tests pass, but global coverage dropped to statements/lines 78.31% (< 80 threshold, enforced in vite.config + CI) because adding real api-module tests changed the denominator. Gaps: error branches in `rickAndMorty.ts` (60%), list error branch in `CharacterListPage`, detail error branch in `CharacterDetailPage`.
- **Concepts explained:** Coverage thresholds are hard gates (`pnpm coverage` exits non-zero); branch coverage of error paths matters, not just happy path.
- **TODO:** Add error-path tests to push statements/lines ≥80: api 500-throw + empty-results + fetchCharacter failure; App-level: list fetch rejects → `role="alert"`; detail fetch rejects → alert in detail panel.

## 2026-12-16 — Feature 8 complete: 13 unit tests, coverage thresholds met

- **Did:** Added api error-path tests (HTTP 500 throw, fetchCharacter failure) + one App-level error test (list fetch rejects → `role="alert"`). Result: 13/13 tests pass; coverage statements 81.92% / branches 62.5% / functions 92.3% / lines 81.92% — all above enforced thresholds (80/50/50/80), `pnpm coverage` exits 0. Commit `9be794e`.
- **Concepts explained:** Coverage gate is enforced in CI; error branches are the cheapest way to lift line coverage because a whole `catch`/`throw` block counts at once.
- **TODO:** Feature 9 — Playwright E2E in `e2e/` against the built app: paginate, open/close detail, search, 404. Then deploy + PR into `routing`.

## 2026-12-16 — E2E strategy: `page.route` network mocks, single inline spec file

- **Did:** E2E scope/structure decision point resolved before writing specs. Journeys fixed by TASK.md: paginate, open/close detail, search, 404 — against the built app (`webServer` in playwright.config runs `pnpm build && pnpm preview --port 4173`).
- **Options considered:** Network — real Rick & Morty API vs `page.route('**/api/character**')` mocks; structure — single `e2e/catalog.spec.ts` with inline role-based selectors vs page-object helpers. Criteria: determinism/speed in CI, independence from rate limits, readability for 4 scenarios, focus on user-visible behavior.
- **Decision & justification:** Chose **page.route mocks** — student's own words: tests become fast, deterministic in CI, and protected from public-API rate limits. Chose **one spec file with inline selectors** — student's words: for 4 scenarios a single spec file is much simpler and more readable than extracting a Page Object.
- **Concepts explained:** `page.route` intercepts network at the browser level; list vs detail mock distinguished by URL (`/character/{id}` suffix); E2E asserts visible behavior + URL (`toHaveURL`), not internals.
- **TODO:** Write `e2e/catalog.spec.ts` (4 scenarios), delete `e2e/example.spec.ts`, run `pnpm e2e` green.

## 2026-12-16 — Feature 9 complete: 4 Playwright E2E tests green

- **Did:** `e2e/catalog.spec.ts` (example spec removed) — 4 user journeys with `page.route` API mocks in `beforeEach`: pagination syncs `?page=2` to URL, detail opens at `/character/1?page=1` and Close returns to `/?page=1`, search writes `?search=rick&page=1`, unknown route shows 404 with link back. `pnpm e2e` (build + preview on :4173 + headless Chromium): **4/4 passed in 2.7s**. Full suite green: 13/13 unit tests, coverage 81.92/62.5/92.3/81.92 (thresholds met), lint 0 errors, format clean. Commit `530ef2f`.
- **Concepts explained:** E2E runs against the production build via `webServer`; role-based locators + `toHaveURL` assert user-visible behavior and URL; `page.route().fulfill()` makes tests deterministic and offline-safe.
- **TODO:** Deploy (SPA fallback on nested routes!) + PR into `routing` with live link. Then Task 2 done.
