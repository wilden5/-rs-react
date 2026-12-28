# Decision log — Mini-shop (Task 3)

## 2026-12-28 — State library: Redux Toolkit

- **Did:** First decision point of Task 3 resolved before any implementation. Baseline verified green: `pnpm test` 1 passed, `pnpm lint` 0/0, `pnpm format` clean.
- **Options considered:** Redux Toolkit (slices/actions/reducers conventions, Immer inside, DevTools, persistence middleware, more boilerplate) vs Zustand (minimal hook store, `set` updates, selectors inline, less code). Criteria weighed per `docs/state-management.md` → "Questions to weigh": setup vs conventions, selective subscriptions (partial updates, Feature 3), immutability model, tooling/persistence, store testing/reset, and the Task 4 pairing (Redux → RTK Query, Zustand → TanStack Query) — noted without steering.
- **Decision & justification:** Chose **Redux Toolkit** — student's own words: familiar from Angular (NgRx-like), more flexible and "more native" to him, and boilerplate doesn't scare him.
- **Concepts explained:** RTK = conventions over configuration: `configureStore` + `createSlice`; Immer lets reducers look mutable but produces immutable updates.
- **TODO:** Phase 1 — install `@reduxjs/toolkit` + `react-redux`, create store + first slice, wrap app in `<Provider>`. Next decision: store shape / slices.
