# test-harness-ia

Prompt-driven generator for an **external, AI-assisted end-to-end (E2E) test harness**
built with Playwright + TypeScript and driven by Claude Code.

This repository is the **workspace / generator** - it is *not* the application under
test (SUT). It holds reusable prompts and setup scripts that scaffold a clean, generic
harness from just two URLs (a UI base URL and an API base URL). The generated harness
stays separated from the SUT.

Current SUT target - **OmniPizza**:

- UI  : https://omnipizza-frontend.onrender.com/
- API : https://omnipizza-backend.onrender.com

## Repository layout

```
prompts/    Numbered prompt files that drive each phase of the work
scripts/    Cross-platform setup scripts (PowerShell + bash)
harness/    A generated harness workspace (its own git repo)
```

## Prerequisites

- Required: `node`, `pnpm` (auto-enabled via corepack if missing), `claude` (Claude Code CLI), `git`
- Optional: `gh` (GitHub CLI), `code` (VS Code)

## Quick start

Scaffold a new harness workspace into `./harness`.

Windows (PowerShell):

```
powershell -ExecutionPolicy Bypass -File .\scripts\setup-ia-harness.ps1 -TargetDir .\harness
```

macOS / Linux (bash):

```
chmod +x scripts/setup-ia-harness.sh
./scripts/setup-ia-harness.sh ./harness
```

### Options

| Purpose                       | PowerShell            | bash                       |
| ----------------------------- | --------------------- | -------------------------- |
| Target directory (required)   | `-TargetDir <path>`   | `<target-dir>` (positional)|
| UI base URL                   | `-UiUrl <url>`        | `--ui-url <url>`           |
| API base URL                  | `-ApiUrl <url>`       | `--api-url <url>`          |
| Continue if target not empty  | `-Force`              | `--force`                  |
| Do not open VS Code           | `-NoOpenCode`         | `--no-open-code`           |

URLs default to the OmniPizza endpoints above; override them to target any app.

## What the setup script generates

Into the target directory:

- `.mcp.json` - Playwright MCP server config for Claude Code (`mcpServers`)
- `.vscode/mcp.json` - Playwright MCP server config for VS Code (native `servers` schema)
- `PROJECT_BRIEF.md` - stable brief (mission, URLs, toolchain, architecture, quality + token rules)
- `CLAUDE.md` - instructions for Claude Code working *inside* the harness
- `.gitignore`
- an initialized git repo with a baseline commit

It deliberately does **not** create `src/`, `package.json`, `playwright.config.ts`,
feature files, or a `prompts/` folder - those come later.

## Workflow

1. Run the setup script (prompt `prompts/00-create-setup-scripts.md`) to scaffold the harness.
2. Open the harness and run the **architect** prompt to create the foundation
   (`src/`, `package.json`, `playwright.config.ts`) and then `TEST_PLAN.md`.
3. Only after `TEST_PLAN.md` exists, implement UI/API feature test slices.
4. `prompts/frontend-testid-instrumentation.md` runs in the SUT **frontend** repo
   (not here) to add stable `data-testid` attributes.

## Notes

- The generated `harness/` is its own git repository; the repo root is not currently under git.
- Keep everything generic: the only assumptions about the SUT are the UI and API URLs.
- To change what the scripts generate, edit the here-strings inside the scripts - not the
  generated files (they are overwritten on the next run).
