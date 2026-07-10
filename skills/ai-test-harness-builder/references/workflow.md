# Reusable Workflow — AI Test Harness Builder

Detailed steps per phase. Everything stays generic and driven only by `UI_URL` / `API_URL`.
Do not hardcode feature names; discover them.

## 1. Inputs

- `UI_URL`, `API_URL` — the only assumptions about the SUT.
- `TARGET_DIR` — harness workspace location (its own git repo).

## 2. Bootstrap

- `PROJECT_BRIEF.md` — mission, the two URLs, toolchain, architecture goal, quality rules.
- `CLAUDE.md` — agent instructions and read order (PROJECT_BRIEF → AGENTS → TEST_PLAN);
  rule: no app-specific code before `TEST_PLAN.md`; small, verified changes.
- Configure the **Playwright MCP** server for browser exploration (an `.mcp.json` for the CLI;
  the editor-native config if one is used). Do not install global tools silently.

## 3. Foundation (generic only — no feature code yet)

- `AGENTS.md` — folder tree, pattern-to-home table, naming rules, locator rules, API rules,
  SOLID/DRY/KISS, vertical-slicing rules, and a "discovered later" list.
- `package.json` scripts: `test`, `test:ui`, `test:api`, `test:smoke`, `test:headed`,
  `typecheck`, `report`, `install:browsers`.
- `playwright.config.ts` — two projects: a UI project (`**/*.spec.ts`) and an API project
  (`**/*.api.spec.ts`); env-driven base URLs; on CI use `workers: 1`, `retries`, `forbidOnly`.
- `src/core` — `env` (frozen singleton read from env vars), `BasePage` + `BaseService`
  (Template Method), a custom reporter (Observer). **Core never imports feature code.**
- `src/shared` — `fixtures` (the DI seam) and generic `types`.
- Reserve for later (create only when a slice needs them): `src/pages`, `src/services`,
  `src/flows`, `src/data`, `src/tests/ui`, `src/tests/api`.

## 4. Discovery → TEST_PLAN.md

- **UI**: navigate `UI_URL` with Playwright MCP; take accessibility snapshots; harvest stable
  `data-testid`s and roles. Record each route's purpose, selectors, shared components, risks.
  - If a persistent header/sidebar/app-shell exists, model it once as **`MenuPage`**
    (a shared component, not a feature slice).
- **API**: try `<API_URL>/openapi.json` and prefixed variants (e.g. `<API_URL>/<prefix>/openapi.json`),
  `/docs`, `/health`, and the root banner. Use only lightweight GET/OPTIONS probes; do not
  brute-force. Confirm the auth scheme and **any required headers** — a `200` seen in the
  browser can hide a header the frontend sends (locale / market / tenant / API version).
- Write `TEST_PLAN.md`: scope, UI map, API map, proposed slices, a test matrix
  (id / layer / slice / priority / scenario / preconditions / expected / evidence), slice order,
  and a blocked/unknown section.
  - **Evidence tags**: `openapi` (declared, runtime unverified), `probe` (a live call with the
    correct auth/headers returned the expected status — this, not `openapi` alone, is what
    "confirmed reachable" means), `inference` (derived). For write endpoints, probe with
    restore/cleanup of any state you mutate; if one cannot be verified safely, leave it blocked.
    Never assert an unconfirmed write endpoint as passing.

## 5. Slices (one thin vertical slice at a time)

- Use slice names from `TEST_PLAN.md`: a kebab/lowercase name + a PascalCase class prefix.
- Typical files: `pages/<Name>Page.ts`, `services/<Name>Service.ts`, `flows/<Name>Flow.ts`,
  `data/<Entity>Factory|Builder.ts` (only when real data creation is needed),
  `tests/ui/<slice>.spec.ts`, `tests/api/<slice>.api.spec.ts`.
- Discover the exact selectors/endpoints for the slice first (a Playwright MCP snapshot; one
  API probe). **Do not invent** selectors, endpoints, bodies, or credentials.
- Write an **API spec only for endpoints confirmed reachable**; keep blocked cases documented,
  not faked.
- Wire DI in `src/shared/fixtures.ts` so specs receive ready-to-use objects. Effective patterns:
  a **worker-scoped** auth token + authenticated request context (login once per worker), and
  UI page fixtures that auto-log-in and return an opened page object. Specs needing an anonymous
  or negative case opt out and build their own context.

## 6. Verification

Run after every slice and before delivery:

- `pnpm typecheck`
- `pnpm test:api`
- `pnpm test:ui`

Keep changes small and verified; a slice lands complete or not at all.

## 7. Healing (when a check fails)

- Find the **smallest root cause**; edit only the necessary files; do not rewrite architecture
  or touch unrelated slices.
- Selector failure → inspect the real page with Playwright MCP before changing locators.
- API failure → re-check endpoint/method/body against `TEST_PLAN.md` and one light probe before
  changing a service or an assertion.
- Do not weaken assertions unless the original is factually wrong. **Never create a fake passing test.**
- Anti-pattern scan after fixing: `waitForTimeout`, XPath, deep CSS, TODO placeholders, core
  importing features, specs bypassing flows without reason, API specs not matching confirmed evidence.

## 8. Delivery (optional)

- **CI** (GitHub Actions): checkout → setup pnpm → setup Node → `pnpm install --frozen-lockfile`
  → `pnpm exec playwright install --with-deps chromium` → `typecheck` → `test:smoke` → `test:api`
  → `test:ui` → upload the Playwright report on failure. Add a warmup step if the SUT cold-starts.
- **GitHub PR** (optional, via `gh`): commit the harness (never secrets/reports/artifacts) and open
  a PR summarizing the slices and coverage.

## Guardrails (apply throughout)

- Only `UI_URL` / `API_URL` are assumed; retarget to another SUT by changing them.
- Prefer `getByRole` > `getByLabel` > `getByTestId`; note any CSS/text selector and keep it in a
  page object.
- Assert API status first, then body; fail loudly with status + body on non-2xx.
- Independent, deterministic, repeatable tests; each sets up and tears down its own data.
- Never commit secrets, `.env`, generated reports, `node_modules`, or test artifacts.
