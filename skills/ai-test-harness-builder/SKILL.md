---
name: ai-test-harness-builder
description: Use when you need to bootstrap or extend a generic, external Playwright + TypeScript AI test harness for a system under test given only its UI and API URLs. Covers the setup files, the reusable foundation, app discovery, TEST_PLAN.md, generated UI/API slices, failure healing, CI, and an optional GitHub PR. Read references/workflow.md before starting any phase.
---

# AI Test Harness Builder

## Overview

Build and maintain an **external** end-to-end test harness that exercises a system under
test (SUT) only through its public **UI** and **API**. The harness stays generic: the *only*
assumptions are two URLs, `UI_URL` and `API_URL`. Auth, navigation, features, entities, and
test data are **discovered**, never hardcoded.

Core principle: **discover before you build; confirm before you assert.** No app-specific
code exists until `TEST_PLAN.md` records evidence for it.

## When to use

- Standing up a new harness for any web app from just its UI + API URLs.
- Adding a vertical slice (page object + service + specs) to an existing harness.
- Wiring CI, or healing a failing check, in such a harness.

Not for: unit-testing code *inside* the SUT repo. This harness is black-box and external.

## Inputs

- `UI_URL` — base URL of the app UI.
- `API_URL` — base URL of the app API.
- `TARGET_DIR` — where the harness workspace (its own git repo) is created.

Everything else is discovered and recorded in `TEST_PLAN.md`.

## Workflow at a glance

1. **Bootstrap** — `PROJECT_BRIEF.md`, `CLAUDE.md`, Playwright MCP config.
2. **Foundation** — `AGENTS.md`, `package.json`, `playwright.config.ts`, `src/core`, `src/shared` (generic only).
3. **Discovery** — explore the UI with Playwright MCP, probe the API (OpenAPI / docs / light GET-OPTIONS), write `TEST_PLAN.md`; model shared navigation once as `MenuPage`.
4. **Slices** — one vertical slice at a time, named from `TEST_PLAN.md`; write an API spec only for confirmed endpoints.
5. **Verify** — `pnpm typecheck`, `pnpm test:api`, `pnpm test:ui`.
6. **Heal** — smallest root-cause fix; never fake a passing test.
7. **Deliver** — optional `gh` commit / PR.

**Read `references/workflow.md` at the start of each phase** for the detailed steps, the exact
files each phase creates, and the per-phase guardrails.

## Guardrails

- Prefer stable selectors (`getByRole` > `getByLabel` > `getByTestId`); keep locators in page objects.
- Assert API status first, then body; write API specs only for endpoints confirmed reachable.
- Tag facts in `TEST_PLAN.md` as `openapi` / `probe` / `inference`; never present inference as confirmed.
- Independent, deterministic tests; no `waitForTimeout`.
- Never commit secrets, `.env`, generated reports, `node_modules`, or test artifacts.
