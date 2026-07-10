# test-harness-ia

External, AI-assisted **Playwright + TypeScript** E2E test harness. It exercises a
system under test (SUT) only through its public **UI** and **API**, and stays generic:
the only assumptions about the SUT are `BASE_URL` and `API_URL`.

Start with `PROJECT_BRIEF.md`, then `AGENTS.md`.

## Requirements

- Node.js (LTS), pnpm (via corepack), Playwright, TypeScript.

## Quickstart

```bash
pnpm install
pnpm run install:browsers   # first time only: downloads Chromium
cp .env.example .env        # then edit BASE_URL / API_URL if needed
pnpm typecheck
```

## Scripts

| Script                     | Purpose                                        |
|----------------------------|------------------------------------------------|
| `pnpm test`                | Run every project.                             |
| `pnpm test:ui`             | UI project only (`ui-chromium`).               |
| `pnpm test:api`            | API project only.                              |
| `pnpm test:smoke`          | Tests tagged `@smoke`.                          |
| `pnpm test:headed`         | UI project in headed mode.                      |
| `pnpm typecheck`           | Type-check without emitting.                    |
| `pnpm report`              | Open the last HTML report.                       |
| `pnpm run install:browsers`| Install the Chromium browser.                   |

## Configuration

Copy `.env.example` to `.env`. Values are read once by `src/core/env.ts` (a frozen
singleton) and drive `playwright.config.ts`:

- `BASE_URL` - UI base URL for the `ui-chromium` project.
- `API_URL`  - API base URL for the `api` project.
- `HEADLESS`, `CI` - generic run flags.

## Layout

See `AGENTS.md` for the full folder tree and conventions. In short: `src/core/` holds
framework internals, `src/shared/` holds cross-feature seams, and specs live in
`src/tests/ui` (`**/*.spec.ts`) and `src/tests/api` (`**/*.api.spec.ts`).

## Next steps

This repository currently contains the **generic foundation only** - no app-specific
tests exist yet. Proceed in order:

1. `prompts/03-test-plan.md` - discover the SUT and write `TEST_PLAN.md`
   (UI cases, API cases, confirmed reachable endpoints).
2. `prompts/04-slice-generator.md` - implement vertical test slices from the plan.

Do not create app-specific pages, services, flows, or data before `TEST_PLAN.md` exists.
