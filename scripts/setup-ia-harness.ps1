<#
.SYNOPSIS
  Set up an external AI test harness workspace (Playwright + TypeScript).

.DESCRIPTION
  Scaffolds a GENERIC, empty harness workspace from only two URLs.
  It creates config, docs and folders that stay separated from the
  system under test (SUT).

  It does NOT create src/, package.json, playwright.config.ts or any
  feature files. Those are created later by the architect prompt.

.EXAMPLE
  ./scripts/setup-ia-harness.ps1 -TargetDir ./harness

.EXAMPLE
  ./scripts/setup-ia-harness.ps1 -TargetDir ./harness -UiUrl https://my-app.test -ApiUrl https://api.my-app.test -Force
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$TargetDir,

    # Optional target URLs. Course example defaults are used when omitted.
    [string]$UiUrl  = "https://omnipizza-frontend.onrender.com/",
    [string]$ApiUrl = "https://omnipizza-backend.onrender.com",

    # Overwrite / continue even if the target directory is not empty.
    [switch]$Force,

    # Do not open VS Code at the end.
    [switch]$NoOpenCode
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

# ---------------------------------------------------------------------------
# Small logging helpers (clear output for beginners).
# ---------------------------------------------------------------------------
function Write-Step { param([string]$Message) Write-Host "[ .. ] $Message" }
function Write-Ok   { param([string]$Message) Write-Host "[ OK ] $Message" }
function Write-Note { param([string]$Message) Write-Host "[ -- ] $Message" }
function Write-Warn { param([string]$Message) Write-Host "[WARN] $Message" }
function Stop-WithError {
    param([string]$Message)
    Write-Host "[FAIL] $Message"
    exit 1
}

function Test-Tool {
    param([string]$Name)
    return [bool](Get-Command $Name -ErrorAction SilentlyContinue)
}

function Write-TextFile {
    param([string]$Path, [string]$Content)
    $dir = Split-Path -Parent $Path
    if ($dir -and -not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
    # ASCII only content; write without BOM for portability.
    Set-Content -Path $Path -Value $Content -Encoding ascii
    Write-Ok "wrote $Path"
}

Write-Host "==========================================================="
Write-Host " External AI test harness setup"
Write-Host "==========================================================="
Write-Note "Target directory : $TargetDir"
Write-Note "UI_URL           : $UiUrl"
Write-Note "API_URL          : $ApiUrl"
Write-Host ""

# ---------------------------------------------------------------------------
# 1. Validate tools.
# ---------------------------------------------------------------------------
Write-Step "Checking required tools"

if (-not (Test-Tool "node"))  { Stop-WithError "node is required but was not found. Install Node.js (LTS)." }
Write-Ok "node found"

# pnpm: enable through corepack when missing (never a silent global install).
if (-not (Test-Tool "pnpm")) {
    if (Test-Tool "corepack") {
        Write-Step "pnpm not found; enabling it through corepack"
        corepack enable pnpm
        if (-not (Test-Tool "pnpm")) {
            Stop-WithError "Tried to enable pnpm through corepack but pnpm is still not available. Open a new shell or run 'corepack enable pnpm' manually."
        }
        Write-Ok "pnpm enabled through corepack"
    }
    else {
        Stop-WithError "pnpm is required but was not found, and corepack is not available to enable it. Install pnpm (see https://pnpm.io/installation)."
    }
}
else {
    Write-Ok "pnpm found"
}

if (-not (Test-Tool "claude")) { Stop-WithError "claude (Claude Code CLI) is required but was not found. Install Claude Code." }
Write-Ok "claude found"

if (-not (Test-Tool "git")) { Stop-WithError "git is required but was not found. Install git." }
Write-Ok "git found"

# Optional tools.
$HasGh = Test-Tool "gh"
if ($HasGh) { Write-Ok "gh found (optional)" } else { Write-Warn "gh not found (optional). GitHub CLI features will be unavailable." }

$HasCode = Test-Tool "code"
if ($HasCode) { Write-Ok "code found (optional)" } else { Write-Warn "code not found (optional). VS Code will not be opened." }

Write-Host ""

# ---------------------------------------------------------------------------
# 2. Prepare the target directory.
# ---------------------------------------------------------------------------
Write-Step "Preparing target directory"

if (-not (Test-Path $TargetDir)) {
    New-Item -ItemType Directory -Path $TargetDir -Force | Out-Null
    Write-Ok "created $TargetDir"
}
else {
    $existing = Get-ChildItem -Force -Path $TargetDir -ErrorAction SilentlyContinue
    if ($existing -and -not $Force) {
        Stop-WithError "Target directory '$TargetDir' is not empty. Re-run with -Force to continue."
    }
    if ($existing) {
        Write-Warn "Target directory is not empty; continuing because -Force was given."
    }
}

# Resolve to a full path for clear messages and VS Code launch.
$TargetFull = (Resolve-Path $TargetDir).Path
Write-Note "Resolved target : $TargetFull"
Write-Host ""

# ---------------------------------------------------------------------------
# 3. Write generic files. Contents stay generic; only UI_URL / API_URL change.
# ---------------------------------------------------------------------------
Write-Step "Writing harness files"

# --- .mcp.json for Claude Code ---
$McpJson = @'
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest"]
    }
  }
}
'@
Write-TextFile -Path (Join-Path $TargetFull ".mcp.json") -Content $McpJson

# --- .vscode/mcp.json for VS Code (native "servers" schema) ---
$VsCodeMcpJson = @'
{
  "servers": {
    "playwright": {
      "type": "stdio",
      "command": "npx",
      "args": ["@playwright/mcp@latest"]
    }
  }
}
'@
Write-TextFile -Path (Join-Path $TargetFull ".vscode/mcp.json") -Content $VsCodeMcpJson

# Note: the prompts/ folder is intentionally NOT created here; the harness
# reuses the existing prompts/ folder that already lives in the repo.

# --- PROJECT_BRIEF.md (URLs interpolated; rest is generic) ---
$ProjectBrief = @"
# PROJECT BRIEF

## Mission
Build and maintain an external, AI-assisted end-to-end (E2E) test harness for
a system under test (SUT). The harness lives in its own workspace and stays
separated from the SUT source code. It exercises the SUT only through its
public UI and API.

## Targets
- UI_URL  : $UiUrl
- API_URL : $ApiUrl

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
"@
Write-TextFile -Path (Join-Path $TargetFull "PROJECT_BRIEF.md") -Content $ProjectBrief

# --- CLAUDE.md ---
$ClaudeMd = @'
# CLAUDE.md - Instructions for Claude Code

This is an external AI test harness workspace. Follow these rules.

1. Read PROJECT_BRIEF.md first.
2. Read AGENTS.md when it exists.
3. Read TEST_PLAN.md before creating any test slices.
4. Do not create app-specific code before TEST_PLAN.md exists.
5. Make small, verified changes and confirm each step.
6. Do not commit secrets or generated reports.

The only assumptions about the system under test are UI_URL and API_URL
(see PROJECT_BRIEF.md). Keep everything else generic.
'@
Write-TextFile -Path (Join-Path $TargetFull "CLAUDE.md") -Content $ClaudeMd

# --- .gitignore ---
$GitIgnore = @'
# Dependencies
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
Thumbs.db
'@
Write-TextFile -Path (Join-Path $TargetFull ".gitignore") -Content $GitIgnore

Write-Host ""

# ---------------------------------------------------------------------------
# 4. Initialize git in the target if needed.
# ---------------------------------------------------------------------------
Write-Step "Initializing git"
if (Test-Path (Join-Path $TargetFull ".git")) {
    Write-Note "git repository already present; leaving it and its history as is."
}
else {
    git -C $TargetFull init | Out-Null
    Write-Ok "git repository initialized"

    # Make a clean baseline commit, but only when a git identity is configured.
    # 'git config' exits non-zero when a value is unset; guard so it never aborts.
    $gitName = $null; $gitEmail = $null
    try {
        $gitName  = git -C $TargetFull config user.name
        $gitEmail = git -C $TargetFull config user.email
    } catch { }
    $global:LASTEXITCODE = 0

    if ($gitName -and $gitEmail) {
        git -C $TargetFull add -A | Out-Null
        git -C $TargetFull commit -m "chore: scaffold external AI test harness" | Out-Null
        Write-Ok "created initial commit"
    }
    else {
        Write-Warn "git user.name/user.email not set; skipping initial commit. Configure them and run 'git commit' yourself."
    }
}
Write-Host ""

# ---------------------------------------------------------------------------
# 5. Open VS Code (optional).
# ---------------------------------------------------------------------------
if ($HasCode -and -not $NoOpenCode) {
    Write-Step "Opening VS Code"
    code $TargetFull
    Write-Ok "VS Code launched"
}
elseif ($NoOpenCode) {
    Write-Note "Skipping VS Code (-NoOpenCode given)."
}

Write-Host ""
Write-Host "==========================================================="
Write-Ok "Harness workspace ready at: $TargetFull"
Write-Host "Next: open the workspace and run the architect prompt to"
Write-Host "create src/, package.json and playwright.config.ts."
Write-Host "==========================================================="
