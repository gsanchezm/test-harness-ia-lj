# AGENTS.md - Harness Conventions

Operating manual for any AI or human agent working **inside** this harness.
Read `PROJECT_BRIEF.md` first, then this file, then `TEST_PLAN.md` (once it exists)
before writing any test slice.

This document describes the **generic foundation only**. Application features, the
auth strategy, shared menu/navigation, entities, and test data are **NOT** defined
here. They are discovered later and recorded in `TEST_PLAN.md` (see
[Discovered later](#discovered-later)).

---

## Folder tree

```
harness/
  AGENTS.md                 # this file
  PROJECT_BRIEF.md          # mission + the only two SUT assumptions (URLs)
  TEST_PLAN.md              # created by prompts/03 before any slice
  README.md
  package.json
  playwright.config.ts      # ui-chromium + api projects, env-driven base URLs
  tsconfig.json
  .env.example              # copy to .env
  src/
    core/                   # framework internals; NEVER import a feature here
      env.ts                # Singleton: frozen `env`
      BasePage.ts           # Template Method for page objects
      BaseService.ts        # Template Method for API clients
      reporter.ts           # Observer: default-exported custom reporter
    shared/                 # cross-feature seams
      fixtures.ts           # DI seam: base Playwright test/expect
      types.ts              # generic reusable types only
    tests/
      ui/                   # **/*.spec.ts       -> ui-chromium project
      api/                  # **/*.api.spec.ts   -> api project
    pages/                  # <Name>Page objects        (created after discovery)
    services/               # <Name>Service API clients  (created after discovery)
    flows/                  # <Name>Flow facades         (created after discovery)
    data/                   # factories/builders         (created after discovery)
```

`pages/`, `services/`, `flows/`, and `data/` do **not** exist yet. Create them only
when `TEST_PLAN.md` justifies the code that lives in them.

---

## Pattern-to-home table

| Pattern            | Lives in                         | When to create                                   |
|--------------------|----------------------------------|--------------------------------------------------|
| Singleton          | `src/core/env.ts`                | Exists now.                                       |
| Template Method    | `src/core/BasePage.ts`, `BaseService.ts` | Exists now.                               |
| Observer           | `src/core/reporter.ts`           | Exists now.                                       |
| DI seam            | `src/shared/fixtures.ts`         | Exists now; extend when real slices need fixtures.|
| Page Object (POM)  | `src/pages/<Name>Page.ts`        | After UI discovery in `TEST_PLAN.md`.             |
| Menu/Nav POM       | `src/pages/MenuPage.ts`          | Only if `TEST_PLAN.md` confirms a nav component.  |
| Service/Adapter    | `src/services/<Name>Service.ts`  | After API discovery in `TEST_PLAN.md`.            |
| Facade (flow)      | `src/flows/<Name>Flow.ts`        | For multi-step feature flows from `TEST_PLAN.md`. |
| Factory            | `src/data/<Entity>Factory.ts`    | Only when real test data creation is needed.      |
| Builder            | `src/data/<Entity>Builder.ts`    | Only when the entity is complex.                  |

---

## Export naming rules

- Page objects: `<DiscoveredName>Page` (e.g. `MenuPage`).
- API clients: `<DiscoveredName>Service`.
- Feature flows/facades: `<DiscoveredName>Flow`.
- Factories: `<DiscoveredEntity>Factory` (only when test data creation is needed).
- Builders: `<DiscoveredEntity>Builder` (only when the entity is complex).
- `env.ts` exports a frozen `env`.
- `reporter.ts` uses a `default` export.
- One primary export per file; the file name matches the export.
- Identifiers in English. Comments only when useful, in Spanish.

---

## Locator rules

- Prefer, in order: `getByRole`, `getByLabel`, `getByTestId`.
- Use `getByText` / CSS / XPath only as a last resort, and leave a note explaining why.
- No brittle nth-child or deep CSS chains.
- Never use `waitForTimeout`; rely on web-first assertions and auto-waiting locators.
- Keep locators inside their Page Object, never inside a spec.

---

## API rules

- Every API client extends `BaseService` (Template Method); it owns its `basePath`
  and never rebuilds the host URL by hand (`env.apiUrl` is the single source).
- Assert on status code first, then on the parsed body.
- No shared mutable state between requests; each test sets up and tears down its own data.
- Fail loudly: surface non-2xx responses with the status and body, no silent catches.
- Endpoints are confirmed reachable in `TEST_PLAN.md` before a client is written.

---

## SOLID / DRY / KISS rules

- **S**: one reason to change per class; a Page Object models one screen, a Service one resource.
- **O**: extend behaviour through `BasePage` / `BaseService` hooks, not by editing `core/`.
- **L**: subclasses honour the base contract; `open()` always returns a ready page.
- **I**: keep interfaces small; do not force a Page Object to expose API concerns.
- **D**: specs depend on abstractions (fixtures, flows), not on raw Playwright wiring.
- **DRY**: reuse existing helpers before writing new ones; no copy-paste selectors.
- **KISS**: the simplest thing that passes; no speculative abstraction, no placeholders.

---

## Code style (control flow)

- Prefer guard clauses and early returns over if/else chains.
- No `else` after a block that returns.
- Avoid nesting beyond ~2 levels; extract a helper instead.
- For 3+ discrete cases, prefer a `switch` or a lookup map over an if/else ladder.

```ts
// avoid
if (ok) {
  doA();
} else {
  doB();
}

// prefer
if (!ok) {
  doB();
  return;
}
doA();
```

---

## Vertical slicing rules

- Deliver one thin, end-to-end slice at a time (one user-visible behaviour).
- A slice may touch `pages/` + `tests/ui/` **or** `services/` + `tests/api/`, plus data
  as needed - but only what that behaviour requires.
- Each test is independent and repeatable; no ordering between specs.
- No TODO placeholders and no half-built feature code; a slice either lands complete or not at all.
- Small, verified changes; run `pnpm typecheck` (and the relevant `pnpm test:*`) before moving on.

---

## Token efficiency rules

- Read `PROJECT_BRIEF.md` and `TEST_PLAN.md` before large exploration.
- Explore narrowly; do not dump whole files when a slice is enough.
- Reuse existing helpers instead of regenerating them.
- Summarize findings; do not paste large outputs back verbatim.

---

## Discovered later

The following are **unknown** to the foundation and must be discovered and recorded in
`TEST_PLAN.md` before any feature code is written:

- Application features and user journeys.
- Auth strategy (login shape, tokens, storage state).
- Shared menu / navigation component (drives whether `MenuPage` exists).
- Domain entities and their factories/builders.
- Test data and confirmed, reachable API endpoints.

Until `TEST_PLAN.md` records these, do not create app-specific pages, services, flows,
data, or fixtures. The foundation stays generic and driven only by `BASE_URL` and `API_URL`.
