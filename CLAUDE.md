# CLAUDE.md - test-harness-ia (generator repo)

Read this first, then `README.md`.

## What this repo is

This is the **generator / workspace** for an external, AI-assisted Playwright + TypeScript
E2E test harness. It is **not** the application under test (SUT). It contains prompts and
setup scripts that scaffold a generic harness from two URLs.

System under test (SUT) = **OmniPizza**:

- UI_URL  : https://omnipizza-frontend.onrender.com/
- API_URL : https://omnipizza-backend.onrender.com

## Layout

- `prompts/` - numbered prompt files that drive each phase. `00-create-setup-scripts.md`
  defines the setup scripts. `frontend-testid-instrumentation.md` is meant to run in the
  SUT **frontend** repo, not here.
- `scripts/setup-ia-harness.ps1` and `.sh` - the setup scripts (PowerShell + bash).
- `harness/` - a **generated** harness workspace. It is its own git repo. To change harness
  output, edit the here-strings in the setup scripts, not the generated files.

## Working rules

- Keep the setup scripts beginner-readable, ASCII-only, with clear errors; do not install
  global tools silently.
- Preserve these deliberate choices (they are intentional, not bugs):
  - PowerShell native flags: `-TargetDir -UiUrl -ApiUrl -Force -NoOpenCode`; bash:
    `--ui-url --api-url --force --no-open-code` with a positional `<target-dir>`.
  - MCP schema is split on purpose: `.mcp.json` uses `mcpServers`; `.vscode/mcp.json` uses
    VS Code's native `servers` + `"type":"stdio"`. Keep both.
  - Scripts do not create `prompts/` in the target (the harness reuses the repo `prompts/`),
    and never create `src/`, `package.json`, or `playwright.config.ts`.
- Run the PowerShell script with `-ExecutionPolicy Bypass` on Windows.
- After editing either script, re-verify: parse the `.ps1` and run `bash -n` on the `.sh`.
- Make small, verified changes; do not commit secrets or generated reports.

## Note

The harness has its own `harness/CLAUDE.md` with instructions that apply *inside* the
generated workspace; this file governs work in the generator repo.
