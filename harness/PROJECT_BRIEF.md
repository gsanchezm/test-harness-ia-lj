# PROJECT BRIEF

## Mission
Build and maintain an external, AI-assisted end-to-end (E2E) test harness for
a system under test (SUT). The harness lives in its own workspace and stays
separated from the SUT source code. It exercises the SUT only through its
public UI and API.

## Targets
- UI_URL  : https://omnipizza-frontend.onrender.com/
- API_URL : https://omnipizza-backend.onrender.com

These two URLs are the only assumptions about the SUT. Change them to point the
harness at a different application. Do not hard-code application feature names
anywhere in the foundation.

## Toolchain
- Node.js (LTS)
- pnpm (enabled through corepack)
- Playwright + TypeScript
- Playwright MCP server (through npx) for browser exploration
- Claude Code as the AI pair
- git, and gh when available

## Architecture goal
- Clear separation between UI tests and API tests.
- Thin, reusable page objects and API clients.
- Configuration driven by UI_URL and API_URL, never by hard-coded features.
- Deterministic, isolated tests that can run headless in CI.

## Quality rules
- Small, verified changes; never large unreviewed rewrites.
- Prefer stable selectors (data-testid) over brittle text or CSS selectors.
- Each test must be independent and repeatable.
- Fail loudly with clear messages; no silent catches.
- Keep the harness generic; adapt to a new SUT by changing UI_URL and API_URL.

## Token efficiency rules
- Read PROJECT_BRIEF.md and TEST_PLAN.md before large exploration.
- Explore narrowly; do not dump whole files when a slice is enough.
- Reuse existing helpers instead of regenerating them.
- Summarize findings; do not paste large outputs back verbatim.

## Required planning step
After the foundation is in place and BEFORE implementing any feature tests, the
AI must create TEST_PLAN.md containing:
- UI test cases
- API test cases
- The confirmed, reachable endpoints (verified against API_URL)

Feature implementation may start only after TEST_PLAN.md exists.
