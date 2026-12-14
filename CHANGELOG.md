# Decision log — Weather Dashboard (Task 1)

> Dates in this log use the student's local timezone (UTC+03:00). Earlier entries were initially stamped in UTC and re-dated on 2026-12-09.

## 2026-12-09 — State tool for the saved-locations collection: `useReducer`

- **Did:** First decision point (Feature 4) resolved before any implementation; baseline verified green (`pnpm test` 1 passed, `pnpm lint` 0 errors, `pnpm format` clean).
- **Options considered:** `useState` with `SavedLocation[]` (each update as a pure `setState` function) vs `useReducer` (all transitions — add/remove/refetch lifecycle — as actions through one pure reducer). Criteria weighed: consistency of add/remove/refetch as the collection grows, explicitness of the per-item `idle → loading → success/error` lifecycle, unit-testability of the update logic in isolation (Feature 8 tests it), readability as transitions multiply. Reading pointed to: `docs/hooks.md` → Basic Hooks (`useState`) and Advanced Hooks (`useReducer`).
- **Decision & justification:** Chose `useReducer` — student's own words: familiar from Angular (NgRx-style reducers), and re-reading TASK.md he sees it as more flexible for per-item error display and the fetch lifecycle.
- **Concepts explained:** React's `useReducer` reducer is a pure function `(state, action) => newState` (same idea as NgRx reducers), but side effects (fetch, timers) must stay in `useEffect`, never inside the reducer.
- **TODO:** Next — Feature 2 (layout, controlled `SearchBar`, units selector), then Feature 3 (fetch + loading/error); reducer implementation comes with Feature 4.

## 2026-12-09 — Pacing: step-by-step, no front-loaded questions

- **Did:** Student asked to work strictly step-by-step and not be questioned about later features ahead of time.
- **Decision & justification:** Deferred by student — the `useEffect` cleanup decision (AbortController vs ignore-stale flag) will be raised when Feature 3 work actually begins, not before.
- **TODO:** Only Feature 2 is in scope right now: layout + controlled `SearchBar` + units selector.

## 2026-12-09 — Feature 2: layout + controlled `SearchBar` + units selector

- **Did:** Created `src/types/weather.ts` (`Units`), `src/components/SearchBar.tsx` (controlled input + units `<select>` + submit, all via props callbacks), wired into `App.tsx` with `useState` for `query`/`units` plus a `submittedSearch` state as the future fetch trigger. Verified: `pnpm test` 1 passed, `pnpm lint` 0 errors, `pnpm format` clean (after one `format:fix` run).
- **Options considered:** Container/presentational split — `App` holds state, `SearchBar` is props-only and knows nothing about the network (student sketched this plan himself).
- **Decision & justification:** Student's own plan: App as the state container, events flow up through `onQueryChange`/`onUnitChange`/`onSubmit` — keeps `SearchBar` reusable and easy to test in isolation.
- **Concepts explained:** Controlled input (`value` + `onChange` from props), form submit with `preventDefault`, props-down/events-up; starter placeholder comment in `App.tsx` still to be removed.
- **TODO:** Student commits his code; next step is Feature 3 (fetch). The `useEffect` cleanup decision stays deferred until Feature 3 begins.

## 2026-12-09 — `useEffect` cleanup strategy: `AbortController`

- **Did:** Second decision point, raised when Feature 3 (fetch in `useEffect`) began, resolved before the effect was written.
- **Options considered:** A — `AbortController` (cleanup calls `controller.abort()`, in-flight request is physically cancelled; aborted fetch throws `AbortError` which must be distinguished and swallowed) vs B — ignore-stale flag (request completes but result is discarded via `ignore = true`). Criteria: no setState after unmount, no duplicate requests under StrictMode double-effect, clean console, readability. Reading: `docs/hooks.md` → `useEffect` + overreacted "Common Mistakes with React Hooks".
- **Decision & justification:** Chose `AbortController` — student's own words: it actually cancels the unnecessary network request, and the `signal` is already threaded through the API functions.
- **Concepts explained:** In the effect's `catch`, an abort must not land in the UI error state — check `error.name === 'AbortError'` (or `controller.signal.aborted`) and return silently, so the console and the error UI stay clean.
- **TODO:** Implement Feature 3 micro-steps 3.1–3.6 (types, `src/api/openMeteo.ts`, App state, effect, result UI, checks + commit).

## 2026-12-09 — Feature 3: fetch + loading/error via `useWeather` hook

- **Did:** API layer `src/api/openMeteo.ts` (`searchCity` + `fetchCurrentWeather`, both accept `AbortSignal`, wrap network errors with `cause`, check `response.ok`, empty geocode results → `null` = "not found"). Student extracted the search effect + `status/data/error` state into a custom hook `src/hooks/useWeather.ts` (AbortController cleanup, AbortError swallowed). `App.tsx` renders idle / loading / error (`role="alert"`) / success. Verified: `pnpm test` 1 passed, `pnpm format` clean, `pnpm lint` 0 errors + 1 open warning (`max-lines-per-function`: `useWeather` is 52 lines, max 50).
- **Options considered:** Effect cleanup via `AbortController` (decision logged above) — applied in the hook.
- **Decision & justification:** Student chose to extract the fetch lifecycle into a custom `useWeather` hook instead of keeping it inline in `App` — student's own words: to clean the App file of extra code; as a bonus the fetch logic is now testable in isolation.
- **Concepts explained:** AbortError must never reach the UI error state; `response.ok` check before `.json()`; empty geocoding `results` means "city not found"; StrictMode's double effect in dev is neutralized by the abort cleanup; `tempC` in `WeatherResult` is °C-only — imperial searches will need conversion when saving (Feature 4).
- **TODO:** Non-null assertions fixed by student. Next: Feature 4 (saved locations via `useReducer`).

## 2026-12-09 — Note: `max-lines-per-function` warning left as-is

- **Did:** `pnpm lint` reports 1 warning (`useWeather` is 52 lines, max 50). Student attempted a fix, it tripped `react-hooks/set-state-in-effect`, the correct pattern (move geocode→forecast orchestration into the API layer, keep `setState` in async callbacks only) was explained — student then explicitly declined to fix it.
- **Decision & justification:** Declined by student — warning intentionally left in place; student's words: "I'm not going to fix this". Note: `oxlint` exits 0 on warnings, so `pnpm lint` / CI stay green; the repo's clean-lint standard is knowingly waived here by the student.

## 2026-12-09 — Feature 4, phase A (UI-first): saved-locations UI with mock data

- **Did:** Added `SavedLocation` to `src/types/weather.ts`; new presentational components `WeatherCard.tsx` (current result + Save button) and `SavedLocations.tsx` (list: per-item status, °C/°F display conversion from `tempC`, Remove/Refetch buttons, `role="alert"` on errors); `App` renders them with a 2-item mock. Verified: `pnpm test` 1 passed, `pnpm format` clean, `pnpm lint` 0 errors + 2 known warnings (`useWeather` 53 lines; `App` 65 lines — App should shrink in phase B once logic moves to the reducer).
- **Decision & justification:** Student chose a UI-first order for Feature 4 — presentational components against mock data first, real state wiring second.
- **Concepts explained:** `tempC` is stored in Celsius always; display conversion for imperial is `F = C × 9/5 + 32` (and back `C = (F − 32) × 5/9` when saving).
- **TODO:** Phase B: reducer in `src/state/locationsReducer.ts`, `useReducer` in App, Save dispatch (extend `WeatherData` with latitude/longitude, convert °F→°C when saving imperial), per-item refetch via `useEffect` on `loading` items with AbortController cleanup.

## 2026-12-10 — Feature 4 complete: saved locations via `useReducer` + refetch hook

- **Did:** `src/state/locationsReducer.ts` — pure reducer with actions `add`/`remove`/`fetchStart`/`fetchSuccess`/`fetchError`; `add` dedupes by case-insensitive name (student's own fix, commit `56fc601`). `src/hooks/useLocationsRefetch.ts` — effect watching `locations`, fetches every `status === 'loading'` item via `fetchCurrentWeather` under one AbortController, dispatches success (°F→°C conversion for imperial) or error, AbortError swallowed, cleanup aborts (extracted from App by student, commit `c06a899`). `App` wires `useReducer(locationsReducer, [])`; Save builds a `SavedLocation` (`crypto.randomUUID()`, tempC conversion) and dispatches `add`. Verified: `pnpm test` 1 passed, `pnpm format` clean, `pnpm lint` 0 errors + 4 warnings (2 known `max-lines-per-function`; new `react/exhaustive-effect-dependencies` on the refetch effect — `dispatch` is a stable reference, so false positive; left as-is per student's accepted-warnings stance).
- **Options considered:** UI-first (phase A) then wiring; refetch effect inline in `App` vs extracted hook — student extracted it into `useLocationsRefetch`.
- **Decision & justification:** `useReducer` for the collection and AbortController cleanup per the decisions logged 2026-12-09; student drove the implementation end to end.
- **Concepts explained:** Reducer stays pure — id/timestamps are created at the dispatch site, never inside the reducer (keeps it unit-testable for Feature 8). Effect loop safety: once `fetchSuccess`/`fetchError` lands, no item remains `loading`, so the effect goes idle.
- **TODO:** Cosmetic: `submittedSearch!.units` at `App.tsx:69` still uses a non-null assertion (safe inside the success branch). Next: Feature 5 — `useLocalStorage` persistence.

## 2026-12-11 — Feature 5: persistence via `useLocalStorage`

- **Did:** `src/hooks/useLocalStorage.ts` — generic `useLocalStorage<T>(key, initialValue)`: lazy `useState` initializer reads/parses localStorage once at mount (try/catch → `initialValue` fallback on missing/corrupt data), `setValue` accepts a plain value or an updater function, persists via `setItem` in try/catch, returns `[value, setValue] as const`. `App.tsx` uses `useLocalStorage<SavedLocation[]>('weather-dashboard:savedLocations', [])` plus a `dispatch` wrapper that runs the pure `locationsReducer` inside the updater — all existing dispatch call sites unchanged. Verified: `pnpm test` 1 passed, `pnpm format` clean, `pnpm lint` 0 errors (warnings left per student's accepted stance).
- **Options considered:** Persisting via a separate `useEffect` that writes to localStorage vs routing the state through the hook — chose the hook because TASK.md requires persistence in a reusable custom hook, not inline.
- **Decision & justification:** Student implemented the generic hook + dispatch wrapper; consistent with TASK.md's reusability requirement and keeps the reducer pure.
- **Concepts explained:** Lazy `useState(() => ...)` initializer runs once per mount; localStorage stores strings only (hence JSON); try/catch around get/set because storage can be unavailable or full; updater-function form of setState so the reducer always sees the latest state.
- **TODO:** Feature 6 is effectively already covered — search fetch lives in `useWeather`, per-item refetch in `useLocationsRefetch`, both via `useEffect` with AbortController cleanup. Next: Feature 7 — Error Boundary.

## 2026-12-11 — Error Boundary design: wrap the whole app

- **Did:** Feature 7 design decision raised (after student watched error-boundary videos) and resolved before implementation.
- **Options considered:** A — boundary around the whole app in `main.tsx` (fallback replaces the entire UI) vs B — boundary around a subtree only (e.g. just the results section). Fallback: plain message vs message + recovery button. Criteria weighed: blast radius when an error fires, user recovery path, what gets logged vs surfaced, ease of asserting in tests. Reading: `docs/README.md` → react.dev Error Boundary (`getDerivedStateFromError` / `componentDidCatch`).
- **Decision & justification:** Chose A — student's own words: simpler, less code, errors are handled app-wide, and it's easier to assert the error UI in tests.
- **Concepts explained:** The Error Boundary is the one allowed class component because hooks cannot catch render errors; `getDerivedStateFromError` renders the fallback, `componentDidCatch` logs the error.
- **TODO:** Implement `ErrorBoundary` class component + a "simulate error" trigger button; wrap `<App/>` in `main.tsx`; checks + commit. Then Feature 8 (tests, coverage).

## 2026-12-11 — Feature 7: Error Boundary implemented

- **Did:** `src/components/ErrorBoundary.tsx` — class component: `static getDerivedStateFromError()` flips `hasError` to render the fallback ("Something went wrong" + **Try again** button that resets state), `componentDidCatch` logs via `console.error`. Trigger: `Bomb` component that throws during render + "Simulate error" button in `App.tsx`; `<App />` wrapped in `<ErrorBoundary>` in `main.tsx` (whole-app, per the decision above). Verified: `pnpm test` 1 passed, `pnpm format` clean, `pnpm lint` 0 errors (5 warnings, left per student's accepted stance).
- **Options considered:** Whole-app vs subtree boundary — whole-app chosen and logged above.
- **Decision & justification:** Student implemented exactly per the logged decision.
- **Concepts explained:** `getDerivedStateFromError` = render fallback, `componentDidCatch` = log; the class component is allowed only here because hooks can't catch render errors.
- **TODO:** Feature 8 — Vitest + RTL tests (reducer, `useLocalStorage`, components, boundary fallback), network mocked via `vi.mock` of the api module; coverage bar ≥80% statements is enforced in `vite.config.ts`. Note for tests: React logs caught errors to console — silence `console.error` in the boundary test.

## 2026-12-11 — Testing strategy: behavioral tests (Vitest + RTL + userEvent, network mocked)

- **Did:** Feature 8 strategy decision raised and resolved before writing tests.
- **Options considered:** A — behavioral tests: pure-logic unit tests (reducer, `useLocalStorage`) + user-flow tests via RTL/`userEvent` (search → weather shown, save → list, refetch, boundary fallback), with `src/api/openMeteo.ts` mocked via `vi.mock` so no real network runs; vs B — component smoke tests only. Criteria: coverage bar ≥80% statements is enforced in `vite.config.ts` (B likely can't reach it); TASK.md wants user-visible behavior asserted, not internals; no real network in tests. Reading: `docs/README.md` → Vitest / React Testing Library.
- **Decision & justification:** Chose A — student's own words: these will surely cover the required 80%.
- **Concepts explained:** Assert behavior via role-based queries (`getByRole`/`findByRole`), not implementation details; mock at the module boundary (the api layer), not `fetch` globally; `userEvent` over `fireEvent` for realistic interactions.
- **TODO:** Write tests: `locationsReducer.test.ts`, `useLocalStorage.test.ts` (via `renderHook`), `SearchBar`/`SavedLocations` component tests, `ErrorBoundary` fallback test (silence `console.error`), `App.test.tsx` flows with mocked api; then `pnpm coverage` must pass thresholds.

## 2026-12-11 — Feature 8, steps 1–2: reducer + `useLocalStorage` unit tests green

- **Did:** `src/state/locationsReducer.test.ts` — 6 tests covering all five actions plus the duplicate-`add` guard; `src/hooks/useLocalStorage.test.ts` — 4 tests via `renderHook`: initial value, persistence to localStorage, updater-function form, corrupt-JSON fallback (with `localStorage.clear()` between tests). 11/11 tests passing. Note: a stub `src/components/SearchBar.test.tsx` with an empty `describe` currently fails the run ("No test found in suite") — to be filled in step 3.
- **Concepts explained:** Pure functions are tested by direct call + `toEqual`, no rendering; hooks are tested with `renderHook` + `act`; jsdom provides a real localStorage in tests.
- **TODO:** Step 3 — component tests (`SearchBar`, `SavedLocations`, `ErrorBoundary`).

## 2026-12-11 — Feature 8 complete: 28 behavioral tests, coverage thresholds met

- **Did:** Component tests (`SearchBar` 4, `SavedLocations` 5, `ErrorBoundary` 3 with silenced `console.error`) and `App.test.tsx` flows with `vi.mock('./api/openMeteo.ts')` — search→weather→save, city-not-found, network error, refetch, boundary trigger. Result: 28/28 tests pass; coverage: statements 92.85%, branches 75.67%, functions 95.34%, lines 92.66% — all above the enforced thresholds (80/50/50/80). `WeatherCard` covered via App flows. Student asked whether `openMeteo.ts` tests could be skipped — answered: yes, thresholds pass without them; the api layer is mocked at the module boundary per the agreed strategy (trade-off noted: URL/param bugs there would go uncaught).
- **Decision & justification:** Testing strategy A (logged above) executed by student; skipping api-layer tests is acceptable because the coverage bar is met — student's call within the agreed strategy.
- **Concepts explained:** `vi.mock` at the module boundary keeps tests network-free; `findBy*` for async UI after fetch; `vi.stubGlobal('fetch')` is the alternative when testing the api layer itself.
- **TODO:** Remaining task-level items: `pnpm build` green, deploy (GitHub Pages/Vercel/Netlify), open PR into `functional-components` with the live link in the description.

## 2026-12-11 — Task 1 wrapped: PR submitted, app deployed

- **Did:** All 8 features implemented and verified: 28/28 tests pass, coverage statements 92.85% / branches 75.67% / functions 95.34% / lines 92.66% (thresholds 80/50/50/80), `pnpm lint` 0 errors, `pnpm format` clean, `pnpm build` green. Deployed to GitHub Pages via `gh-pages` (`base: '/-rs-react/'`); PR `functional-components_wilden5` → `functional-components` created with the live link in the description; submission link sent.
- **Decision log reconciliation (all §4 decision points closed):** `useReducer` for the saved-locations collection (logged 2026-12-09); AbortController effect cleanup (logged); whole-app Error Boundary (logged); behavioral testing strategy with mocked network (logged); custom hooks extracted where logic earned it — `useWeather`, `useLocationsRefetch`, `useLocalStorage` (justified). Known accepted deviations, logged honestly: `max-lines-per-function` warnings left by student's choice.
- **Concepts explained:** Final wrap-up — controlled components, effects with abort cleanup, pure reducer, custom hooks, localStorage persistence, error boundary, behavior-first testing.
- **TODO:** None for Task 1. Next: Task 2.
