#!/usr/bin/env bash
#
# setup-ia-harness.sh
# Set up an external AI test harness workspace (Playwright + TypeScript).
#
# Scaffolds a GENERIC, empty harness workspace from only two URLs. It creates
# config, docs and folders that stay separated from the system under test (SUT).
#
# It does NOT create src/, package.json, playwright.config.ts or any feature
# files. Those are created later by the architect prompt.
#
# Usage:
#   ./scripts/setup-ia-harness.sh <target-dir> [options]
#
# Options:
#   --ui-url <url>     UI base URL   (default: course example)
#   --api-url <url>    API base URL  (default: course example)
#   --force            Continue even if the target directory is not empty
#   --no-open-code     Do not open VS Code at the end
#   -h, --help         Show this help
#
# Examples:
#   ./scripts/setup-ia-harness.sh ./harness
#   ./scripts/setup-ia-harness.sh ./harness --ui-url https://my-app.test --api-url https://api.my-app.test --force

set -euo pipefail

# ---------------------------------------------------------------------------
# Defaults (course example URLs). Override with --ui-url / --api-url.
# ---------------------------------------------------------------------------
TARGET_DIR=""
UI_URL="https://omnipizza-frontend.onrender.com/"
API_URL="https://omnipizza-backend.onrender.com"
FORCE=0
NO_OPEN_CODE=0

# ---------------------------------------------------------------------------
# Small logging helpers (clear output for beginners).
# ---------------------------------------------------------------------------
step()  { echo "[ .. ] $1"; }
ok()    { echo "[ OK ] $1"; }
note()  { echo "[ -- ] $1"; }
warn()  { echo "[WARN] $1"; }
fail()  { echo "[FAIL] $1"; exit 1; }

usage() {
    sed -n '2,25p' "$0" | sed 's/^# \{0,1\}//'
    exit "${1:-0}"
}

has_tool() { command -v "$1" >/dev/null 2>&1; }

write_file() {
    # write_file <path> <content>
    local path="$1"
    local content="$2"
    local dir
    dir="$(dirname "$path")"
    mkdir -p "$dir"
    printf '%s\n' "$content" > "$path"
    ok "wrote $path"
}

# ---------------------------------------------------------------------------
# Parse arguments.
# ---------------------------------------------------------------------------
while [ $# -gt 0 ]; do
    case "$1" in
        --ui-url)
            [ $# -ge 2 ] || fail "--ui-url needs a value"
            UI_URL="$2"; shift 2 ;;
        --api-url)
            [ $# -ge 2 ] || fail "--api-url needs a value"
            API_URL="$2"; shift 2 ;;
        --force)
            FORCE=1; shift ;;
        --no-open-code)
            NO_OPEN_CODE=1; shift ;;
        -h|--help)
            usage 0 ;;
        -*)
            fail "Unknown option: $1" ;;
        *)
            if [ -z "$TARGET_DIR" ]; then
                TARGET_DIR="$1"; shift
            else
                fail "Unexpected extra argument: $1"
            fi ;;
    esac
done

[ -n "$TARGET_DIR" ] || { echo "Error: <target-dir> is required."; echo; usage 1; }

echo "==========================================================="
echo " External AI test harness setup"
echo "==========================================================="
note "Target directory : $TARGET_DIR"
note "UI_URL           : $UI_URL"
note "API_URL          : $API_URL"
echo

# ---------------------------------------------------------------------------
# 1. Validate tools.
# ---------------------------------------------------------------------------
step "Checking required tools"

has_tool node  || fail "node is required but was not found. Install Node.js (LTS)."
ok "node found"

# pnpm: enable through corepack when missing (never a silent global install).
if ! has_tool pnpm; then
    if has_tool corepack; then
        step "pnpm not found; enabling it through corepack"
        corepack enable pnpm
        has_tool pnpm || fail "Tried to enable pnpm through corepack but pnpm is still not available. Open a new shell or run 'corepack enable pnpm' manually."
        ok "pnpm enabled through corepack"
    else
        fail "pnpm is required but was not found, and corepack is not available to enable it. Install pnpm (see https://pnpm.io/installation)."
    fi
else
    ok "pnpm found"
fi

has_tool claude || fail "claude (Claude Code CLI) is required but was not found. Install Claude Code."
ok "claude found"

has_tool git || fail "git is required but was not found. Install git."
ok "git found"

# Optional tools.
if has_tool gh; then ok "gh found (optional)"; else warn "gh not found (optional). GitHub CLI features will be unavailable."; fi

HAS_CODE=0
if has_tool code; then HAS_CODE=1; ok "code found (optional)"; else warn "code not found (optional). VS Code will not be opened."; fi

echo

# ---------------------------------------------------------------------------
# 2. Prepare the target directory.
# ---------------------------------------------------------------------------
step "Preparing target directory"

if [ ! -d "$TARGET_DIR" ]; then
    mkdir -p "$TARGET_DIR"
    ok "created $TARGET_DIR"
else
    if [ -n "$(ls -A "$TARGET_DIR" 2>/dev/null)" ]; then
        if [ "$FORCE" -ne 1 ]; then
            fail "Target directory '$TARGET_DIR' is not empty. Re-run with --force to continue."
        fi
        warn "Target directory is not empty; continuing because --force was given."
    fi
fi

# Resolve to a full path for clear messages and VS Code launch.
TARGET_FULL="$(cd "$TARGET_DIR" && pwd)"
note "Resolved target : $TARGET_FULL"
echo

# ---------------------------------------------------------------------------
# 3. Write generic files. Contents stay generic; only UI_URL / API_URL change.
# ---------------------------------------------------------------------------
step "Writing harness files"

# --- .mcp.json for Claude Code ---
MCP_JSON='{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest"]
    }
  }
}'
write_file "$TARGET_FULL/.mcp.json" "$MCP_JSON"

# --- .vscode/mcp.json for VS Code (native "servers" schema) ---
VSCODE_MCP_JSON='{
  "servers": {
    "playwright": {
      "type": "stdio",
      "command": "npx",
      "args": ["@playwright/mcp@latest"]
    }
  }
}'
write_file "$TARGET_FULL/.vscode/mcp.json" "$VSCODE_MCP_JSON"

# Note: the prompts/ folder is intentionally NOT created here; the harness
# reuses the existing prompts/ folder that already lives in the repo.

# --- PROJECT_BRIEF.md (URLs interpolated; rest is generic) ---
PROJECT_BRIEF="# PROJECT BRIEF

## Mission
Build and maintain an external, AI-assisted end-to-end (E2E) test harness for
a system under test (SUT). The harness lives in its own workspace and stays
separated from the SUT source code. It exercises the SUT only through its
public UI and API.

## Targets
- UI_URL  : ${UI_URL}
- API_URL : ${API_URL}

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

Feature implementation may start only after TEST_PLAN.md exists."
write_file "$TARGET_FULL/PROJECT_BRIEF.md" "$PROJECT_BRIEF"

# --- CLAUDE.md ---
CLAUDE_MD='# CLAUDE.md - Instructions for Claude Code

This is an external AI test harness workspace. Follow these rules.

1. Read PROJECT_BRIEF.md first.
2. Read AGENTS.md when it exists.
3. Read TEST_PLAN.md before creating any test slices.
4. Do not create app-specific code before TEST_PLAN.md exists.
5. Make small, verified changes and confirm each step.
6. Do not commit secrets or generated reports.

The only assumptions about the system under test are UI_URL and API_URL
(see PROJECT_BRIEF.md). Keep everything else generic.'
write_file "$TARGET_FULL/CLAUDE.md" "$CLAUDE_MD"

# --- .gitignore ---
GITIGNORE='# Dependencies
node_modules/

# Playwright output (generated reports, never commit)
/test-results/
/playwright-report/
/blob-report/
/playwright/.cache/

# Environment and secrets
.env
.env.*
!.env.example

# Logs
*.log

# OS and editor cruft
.DS_Store
Thumbs.db'
write_file "$TARGET_FULL/.gitignore" "$GITIGNORE"

echo

# ---------------------------------------------------------------------------
# 4. Initialize git in the target if needed.
# ---------------------------------------------------------------------------
step "Initializing git"
if [ -d "$TARGET_FULL/.git" ]; then
    note "git repository already present; leaving it and its history as is."
else
    git -C "$TARGET_FULL" init >/dev/null
    ok "git repository initialized"

    # Make a clean baseline commit, but only when a git identity is configured.
    # 'git config' exits non-zero when a value is unset; '|| true' keeps set -e happy.
    git_name="$(git -C "$TARGET_FULL" config user.name || true)"
    git_email="$(git -C "$TARGET_FULL" config user.email || true)"
    if [ -n "$git_name" ] && [ -n "$git_email" ]; then
        git -C "$TARGET_FULL" add -A
        git -C "$TARGET_FULL" commit -m "chore: scaffold external AI test harness" >/dev/null
        ok "created initial commit"
    else
        warn "git user.name/user.email not set; skipping initial commit. Configure them and run 'git commit' yourself."
    fi
fi
echo

# ---------------------------------------------------------------------------
# 5. Open VS Code (optional).
# ---------------------------------------------------------------------------
if [ "$HAS_CODE" -eq 1 ] && [ "$NO_OPEN_CODE" -ne 1 ]; then
    step "Opening VS Code"
    code "$TARGET_FULL"
    ok "VS Code launched"
elif [ "$NO_OPEN_CODE" -eq 1 ]; then
    note "Skipping VS Code (--no-open-code given)."
fi

echo
echo "==========================================================="
ok "Harness workspace ready at: $TARGET_FULL"
echo "Next: open the workspace and run the architect prompt to"
echo "create src/, package.json and playwright.config.ts."
echo "==========================================================="
