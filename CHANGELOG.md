# Decision log — Mini-shop (Task 3)

## 2026-12-28 — State library: Redux Toolkit

- **Did:** First decision point of Task 3 resolved before any implementation. Baseline verified green: `pnpm test` 1 passed, `pnpm lint` 0/0, `pnpm format` clean.
- **Options considered:** Redux Toolkit (slices/actions/reducers conventions, Immer inside, DevTools, persistence middleware, more boilerplate) vs Zustand (minimal hook store, `set` updates, selectors inline, less code). Criteria weighed per `docs/state-management.md` → "Questions to weigh": setup vs conventions, selective subscriptions (partial updates, Feature 3), immutability model, tooling/persistence, store testing/reset, and the Task 4 pairing (Redux → RTK Query, Zustand → TanStack Query) — noted without steering.
- **Decision & justification:** Chose **Redux Toolkit** — student's own words: familiar from Angular (NgRx-like), more flexible and "more native" to him, and boilerplate doesn't scare him.
- **Concepts explained:** RTK = conventions over configuration: `configureStore` + `createSlice`; Immer lets reducers look mutable but produces immutable updates.
- **TODO:** Phase 1 — install `@reduxjs/toolkit` + `react-redux`, create store + first slice, wrap app in `<Provider>`. Next decision: store shape / slices.

## 2026-12-28 — Store shape: full product in cart + memoized selectors + products slice

- **Did:** Store-shape decision resolved before writing the store.
- **Options considered:** Cart item as `{ productId, quantity }` vs full product copy in the cart; count/total stored in state vs derived by selectors; products (server data) in the store vs kept in a component after fetch. Criteria: single source of truth (no desync between cached totals and items), behavior after reload from localStorage, coverage of the "products + cart in the store" requirement.
- **Decision & justification:** Chose **B** — cart item stores the full product object plus `quantity`; count/total computed by **memoized selectors** (`createSelector`) from items; products live in a separate `productsSlice`. Student's own words: single source of truth without total desync, cart restored from localStorage shows names/prices immediately without waiting for the catalog fetch, and it fully covers the "products + cart in the store" requirement.
- **Concepts explained:** `createSelector` (RTK re-exports reselect) memoizes derived values; server data (products) can still live in the store as a slice with status (idle/loading/success/error).
- **TODO:** Phase 1 implementation: install libs, `types/product.ts`, `cartSlice` (addItem/removeItem/setQuantity with full product payload), `productsSlice` (items + status), `store.ts`, `<Provider>` in main.tsx.

## 2026-12-28 — Phase 1 done: RTK store wired with Provider

- **Did:** Installed `@reduxjs/toolkit` + `react-redux`. `src/types/product.ts` (`Product`, `CartItem`); `cartSlice` — `addItem` (полный product + quantity, инкремент если есть), `removeItem`, `setQuantity` (≤0 удаляет), memoized `selectCartItems/Count/Total` через `createSelector`; `productsSlice` — items + status idle/loading/success/error + `fetchStart/Success/Failure`; `store.ts` — `configureStore` + exported `RootState`/`AppDispatch`; `main.tsx` — `<Provider store={store}>`. Verified: `pnpm test` 1 passed, `pnpm lint` 0/0, `pnpm format` clean. Commit `bcc0644`.
- **Concepts explained:** `createSlice` генерирует actions+reducer; Immer внутри позволяет «мутировать» черновик; `createSelector` = мемоизированные производные значения; `Provider` прокидывает стор через React Context сам.
- **TODO:** Phase 2 — fetch products (FakeStore API) into `productsSlice` + product list UI with "Add to cart".

## 2026-12-28 — Phase 2 done: products fetched into the store, list UI, add-to-cart

- **Did:** `src/api/fakeStore.ts` (`fetchProducts` with signal + error wrapping); fetch effect in `App` dispatching `fetchStart/Success/Failure` (deps `[dispatch]` only — status-guard removed after diagnosing an infinite-loading bug: StrictMode double-effect aborted the first request and the guard blocked the refetch, leaving status stuck at `loading`); `ProductList` (loading/error/list via `useSelector`), `ProductCard` (props destructured correctly, Add-to-cart dispatches `addItem`); smoke test fixed by wrapping `<App/>` in `<Provider store={store}>` + `vi.mock` of the api module (no network in unit tests). Verified: `pnpm test` 1 passed, `pnpm lint` 0/0, `pnpm format` clean. Commit `c67d6e1`.
- **Concepts explained:** `useSelector`/`useDispatch` need the redux `Provider`; effects that fire one fetch per mount should depend on stable values only — guard-by-status + StrictMode double-run + abort = stuck loading.
- **TODO:** Phase 3 — cart UI: summary (count/total via memoized selectors), cart panel with quantity +/- and remove.

## 2026-12-28 — Phase 3 done: cart UI (summary + panel with quantity controls)

- **Did:** `CartSummary` (sticky header, `selectCartCount`/`selectCartTotal` via separate `useSelector` calls = partial updates: ProductList doesn't re-render on cart changes); `CartPanel` (items from `selectCartItems`, "−"/"+" → `setQuantity`, Remove → `removeItem`, total at bottom); App layout header+main+aside. Verified: `pnpm test` 1 passed, `pnpm lint` 0/0, `pnpm format` clean. Commit `94e4040`.
- **Concepts explained:** One `useSelector` per slice value = component re-renders only when its own slice changes (the Feature 3 partial-updates requirement); quantity ≤ 0 removes the item.
- **TODO:** Phase 4 — theme via Context (light/dark, `data-theme` on <html> in useEffect). Then Phase 5 — cart persistence to localStorage. Styling pass with CSS variables for both themes.

## 2026-12-28 — Context vs store: theme in Context, cart in the store (Feature 6 rationale)

- **Did:** Context-vs-store decision resolved; this entry doubles as the Feature 6 written rationale.
- **Options considered:** A — theme in React Context, cart in the Redux store (what TASK.md prescribes) vs B — theme also in the store. Criteria: change frequency, number of consumers, and the fact that Context has **no selective subscription** — every consumer re-renders on any value change. Reading: `docs/context-api.md` → Understanding Context API.
- **Decision & justification:** Chose **A** — student's own words: the theme changes rarely and is needed app-wide, while the cart lives in the Redux store because Context has no selective subscription, so every cart change would re-render all context consumers.
- **Concepts explained:** Context = broadcast to all consumers (fine for rarely-changing global UI state like theme); store = selective subscriptions via selectors (needed for frequently-changing state like the cart).
- **TODO:** Implement `ThemeContext` + `ThemeProvider` + `useTheme`, `data-theme` on `<html>` in useEffect (only allowed direct DOM access), toggle in header, wrap in main.tsx.

## 2026-12-28 — Phase 4 done: theme via Context

- **Did:** `src/context/ThemeContext.tsx` (`createContext`, `ThemeProvider` with `useState<'light'|'dark'>`, `useEffect` setting `document.documentElement.dataset.theme` — the only allowed direct DOM access, `useTheme` hook with null-guard); `ThemeToggle` button in header; `<ThemeProvider>` wraps App in `main.tsx`; smoke test now wraps App in both Provider and ThemeProvider. CSS already theme-aware via `[data-theme='dark']` variables. Verified: `pnpm test` 1 passed, `pnpm lint` 0/0, `pnpm format` clean. Commit `a75e90d`.
- **Concepts explained:** Context value change re-renders all consumers — fine for rarely-changing theme; tests must wrap components in every provider they depend on.
- **TODO:** Phase 5 — cart persistence to localStorage (decision point: RTK persist middleware vs `store.subscribe` vs custom hook). Then unit tests + E2E.

## 2026-12-28 — Cart persistence: `preloadedState` + `store.subscribe` in store.ts

- **Did:** Persistence-approach decision resolved before implementing.
- **Options considered:** A — `redux-persist` middleware (auto save/rehydrate, extra dependency, serialization magic) vs B — manual `preloadedState` from localStorage + `store.subscribe` writer in `store.ts` vs C — custom hook syncing store→localStorage in the UI layer. Criteria: where the sync logic lives, rehydration on load, testability, extra dependencies. Reading: `docs/state-management.md` → RTK docs (`configureStore`, `preloadedState`, `subscribe`).
- **Decision & justification:** Chose **B** — student's own words: no extra dependency and no redux-persist serialization pitfalls; sync logic stays at store configuration, not smeared across UI components; easiest to test.
- **Concepts explained:** `preloadedState` merges into initial state at store creation (rehydration); `store.subscribe(listener)` fires on every dispatch — the place to persist.
- **TODO:** Implement in `store.ts`: read `localStorage.getItem('cart')` (try/catch) as preloadedState for the cart slice; `store.subscribe(() => localStorage.setItem('cart', JSON.stringify(store.getState().cart)))` in try/catch. Verify reload keeps the cart.

## 2026-12-28 — Phase 5 done: cart persists to localStorage

- **Did:** `store.ts` — `loadCartState()` (try/catch + `Array.isArray` shape check) feeds `preloadedState` (conditionally spread — passing `{ cart: undefined }` made `configureStore` demand `Reducer<CartState, UnknownAction, CartState | undefined>` and broke tsc; fixed and verified `tsc --noEmit` clean); `store.subscribe` writes `state.cart` to `localStorage` under `mini-shop:cart` on every dispatch; `createAppStore()` factory exported for per-test stores. Verified: tsc clean, `pnpm test` 1 passed, lint 0/0, format clean. Commit `e5708c9`.
- **Concepts explained:** `preloadedState` = rehydration at store creation; `subscribe` = write-through persistence; conditional spread keeps reducer types intact.
- **TODO:** Feature 8 — unit tests: cartSlice reducers/selectors (fresh store per test via `createAppStore`), ThemeContext, components with providers wrapper, App flows with mocked api. Coverage thresholds. Then Feature 9 E2E (add to cart, quantity, persistence across reload, theme toggle), deploy + PR into `state-management`.

## 2026-12-28 — Testing strategy: behavioral tests, fresh store per test, network mocked

- **Did:** Testing-strategy decision confirmed by student before writing tests.
- **Decision & justification:** Behavioral tests (student confirmed "да, будем мокать") — store tested in isolation via `createAppStore()` per test, components via RTL wrapped in all providers (`renderWithProviders`), api module mocked with `vi.mock` so no real network; assert user-visible behavior + store state.
- **TODO:** Implement Feature 8 per plan: test-utils helper, cartSlice tests, store persistence test, ThemeContext test, component tests, App flow test; then `pnpm coverage` ≥ thresholds.

## 2026-12-28 — Feature 8 done: 15 unit tests, coverage above thresholds

- **Did:** `test-utils.tsx` (`renderWithProviders` — fresh `createAppStore()` per test + Provider + ThemeProvider); `cartSlice.test.ts` (5: add new/existing, setQuantity incl. ≤0-removes, remove, selectors count/total); `store.test.ts` (2: rehydration from localStorage, subscribe-writes-on-dispatch); `ThemeContext.test.tsx` (3: default light + dataset, toggle to dark, throws outside provider); `ProductCard`/`CartPanel`/`ThemeToggle` tests (dispatch effects on store, qty +/-, remove, theme toggle); `App.test.tsx` (2 flows with `vi.mock` of fakeStore api). Result: 15/15 pass; coverage statements 92.38 / branches 67.74 / functions 92.85 / lines 93.25 — thresholds (80/50/50/80) met, `pnpm coverage` exits 0.
- **Concepts explained:** Arrange-Act-Assert with a pre-seeded store (dispatch before render) instead of preloadedState plumbing in tests; `screen` must be imported from RTL; error-message assertions need exact strings.
- **TODO:** Feature 9 — Playwright E2E: add to cart, change quantity, cart persists across reload, theme toggle. Then verify PR/deploy.

## 2026-12-28 — Feature 9 done: 4 Playwright E2E green

- **Did:** `e2e/shop.spec.ts` (example spec removed) — 4 journeys with `page.route('**/fakestoreapi.com/**')` mock in `beforeEach`: add to cart updates header count/total, quantity +/− in cart panel, cart survives `page.reload()` via localStorage, theme toggle flips `data-theme` on `<html>`. Debug note: initial glob `**fakestoreapi.com` did not match the request URL and tests hit the real API — fixed to `**/fakestoreapi.com/**`. Result: `pnpm e2e` 4/4 passed (build + preview on :4173, headless Chromium).
- **Concepts explained:** Playwright glob needs `**/host/**` form to match scheme+path; each test gets a fresh browser context (clean localStorage); E2E asserts visible behavior + URL/attributes.
- **TODO:** Final full check (`test`, `lint`, `format`, `coverage`, `e2e`, `build`), commit, push, PR `state-management_wilden5` → `state-management` with live link."}
