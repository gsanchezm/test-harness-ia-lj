# 04 - Slice Generator

```text
ROLE:
You generate one vertical slice at a time in an existing Playwright + TypeScript harness.

VARIABLES:
SLICE=<one slice folder name from TEST_PLAN.md, kebab/lowercase, e.g. auth>
CLASS=<PascalCase prefix for that slice, e.g. Auth>
SEED_SLICE=<empty for the first slice, otherwise a completed slice to mirror>

LAYOUT (authoritative - see AGENTS.md):
This harness does NOT use src/features. Files land in the shared folders and Playwright
discovers specs only under src/tests (see playwright.config.ts testDir).
- Page objects  -> src/pages/<Class>Page.ts        (class <Class>Page)
- Shared nav    -> src/pages/MenuPage.ts            (class MenuPage)
- API clients   -> src/services/<Class>Service.ts   (class <Class>Service)
- Flow facades  -> src/flows/<Class>Flow.ts         (class <Class>Flow)
- Factories     -> src/data/<Entity>Factory.ts
- Builders      -> src/data/<Entity>Builder.ts
- UI specs      -> src/tests/ui/<SLICE>.spec.ts      (ui-chromium project)
- API specs     -> src/tests/api/<SLICE>.api.spec.ts (api project)
One primary export per file; the file name matches the export (AGENTS.md naming rules).

CONTEXT:
Read AGENTS.md first.
Read PROJECT_BRIEF.md.
Read TEST_PLAN.md.
Use the Target App UI/API URLs from PROJECT_BRIEF.md.
If SEED_SLICE is not empty, read that slice's existing files (its <Class>Page.ts,
<Class>Service.ts, <Class>Flow.ts under src/pages|services|flows, and its specs under
src/tests) and mirror its style, naming, test structure, and comment density.

MANDATORY DISCOVERY CHECK:
Before writing code:
1. Find SLICE in TEST_PLAN.md and list the exact UI/API cases assigned to it.
2. Use Playwright MCP to navigate the UI URL and inspect only the UI area needed for SLICE.
3. Confirm real selectors from accessibility snapshots, labels, roles, or test ids.
4. If TEST_PLAN.md says the app has a shared menu/navigation component, create or reuse
   src/pages/MenuPage.ts.
5. For API cases in TEST_PLAN.md, confirm the endpoint/method/body from TEST_PLAN.md,
   OpenAPI/docs, or one lightweight probe.
Do not invent selectors, endpoints, request bodies, response shapes, entities, or credentials.

TASK:
Generate the SLICE as one vertical slice, placing each file in its harness folder per the
LAYOUT above.

TYPICAL FILES:
- src/pages/<Class>Page.ts          when the slice has UI behavior
- src/services/<Class>Service.ts    when the slice has confirmed API behavior
- src/data/<Entity>Factory.ts       only when real test data creation is needed
- src/data/<Entity>Builder.ts       only when a discovered entity is complex
- src/flows/<Class>Flow.ts          when the test needs multi-step orchestration
- src/tests/ui/<SLICE>.spec.ts      when TEST_PLAN.md contains UI cases for this slice
- src/tests/api/<SLICE>.api.spec.ts when TEST_PLAN.md contains confirmed API cases for this slice
- src/pages/MenuPage.ts             only when TEST_PLAN.md confirms shared menu/navigation exists

RULES:
- Do not edit unrelated slices.
- Do not create files for cases that are blocked or unknown in TEST_PLAN.md.
- Specs import test and expect from ../../shared/fixtures.
- Tests depend on flows or page-level public methods, not direct locator internals.
- UI specs live in src/tests/ui and use <SLICE>.spec.ts.
- API specs live in src/tests/api, use <SLICE>.api.spec.ts, and run under the api project.
- Implement only cases listed for SLICE in TEST_PLAN.md.
- If a planned API case is blocked by missing endpoint evidence, document it in the delivery
  and do not create a fake passing test.
- Locators prefer getByRole/getByLabel/getByTestId.
- No waitForTimeout.
- No deep CSS.
- No XPath.
- No TODOs.
- Keep the slice small enough to review.

VERIFY:
Run:
- pnpm typecheck
- if a UI spec exists:  pnpm exec playwright test src/tests/ui/<SLICE>.spec.ts --project=ui-chromium
- if an API spec exists: pnpm exec playwright test src/tests/api/<SLICE>.api.spec.ts --project=api

DELIVERY:
Return:
- files written
- TEST_PLAN.md cases implemented
- selectors confirmed by MCP
- API endpoints confirmed
- whether `MenuPage` was created/reused
- verification result
- if failing, smallest next fix
```
