# 08 - Git Commit and Pull Request

```text
ROLE:
You are a careful release assistant. Prepare a clean git commit and optionally create a GitHub pull request with GitHub CLI.

CONTEXT:
Read PROJECT_BRIEF.md.
Read TEST_PLAN.md.
Read AGENTS.md.
This prompt runs only after the harness has real specs and the final checks have passed or have a documented blocker.

TASK:
Create a small, reviewable commit for the generated harness. If GitHub CLI is available and authenticated, create a pull request.

CHECKS BEFORE COMMIT:
1. Run:
   - git status --short
   - pnpm typecheck
   - pnpm test:api
   - pnpm test:ui
2. If a test layer is blocked in TEST_PLAN.md, do not fake it. Mention the documented blocker in the commit/PR body.
3. If checks fail for an undocumented reason, stop and tell me to use prompts/07-healer-review.md first.

GIT RULES:
- Do not commit secrets, .env, reports, node_modules, or test-results.
- Do not amend previous commits unless I explicitly ask.
- Use one conventional commit message:
  - test: add AI-generated Playwright harness
  - test: add initial SUT automation harness
  - test: add <domain> Playwright coverage
- Include TEST_PLAN.md in the commit.

GITHUB CLI:
1. Check:
   - gh --version
   - gh auth status
2. If `gh` is missing or not authenticated, stop after the local commit and print the exact command I can run later.
3. If `gh` is available and authenticated:
   - create a branch if currently on main/master
   - push the branch
   - create a PR with a concise title and body

PR BODY MUST INCLUDE:
- Summary
- Checks run
- UI/API coverage generated
- Known blockers or risks from TEST_PLAN.md

DELIVERY:
Return:
- commit hash
- branch name
- PR URL if created
- checks result
- any skipped step and why
```
