# 02 - Master Architect

```text
ROLE:
You are the architect for a new Playwright + TypeScript E2E harness.
Create a generic framework foundation that can attach to any SUT later.

CONTEXT:
Read PROJECT_BRIEF.md first.
Use the UI/API URLs only as environment defaults. Do not inspect or model the application yet.
This folder is empty or only contains setup files.

TASK:
Create the FOUNDATION only. Do not create TEST_PLAN.md, feature slices, app-specific auth, app-specific data, or app-specific page objects yet.

FILES TO CREATE:
1. AGENTS.md
   Include:
   - generic folder tree
   - pattern-to-home table
   - export naming rules
   - locator rules
   - API rules
   - SOLID/DRY/KISS rules
   - vertical slicing rules
   - token efficiency rules
   - rule that application features, auth strategy, shared menu/navigation, entities, and test data are discovered later from TEST_PLAN.md
2. package.json
   Use pnpm, TypeScript, Playwright, dotenv.
   Include scripts:
   - test
   - test:ui
   - test:api
   - test:smoke
   - test:headed
   - typecheck
   - report
   - install:browsers
3. playwright.config.ts
   Projects:
   - ui-chromium for **/*.spec.ts
   - api for **/*.api.spec.ts
   Use env-driven base URLs:
   - BASE_URL for UI
   - API_URL for API
4. tsconfig.json
5. .env.example
6. .gitignore
7. README.md
   Explain that the next step is prompts/03-test-plan.md, then prompts/04-slice-generator.md.
8. src/core/
   - env.ts
   - BasePage.ts
   - BaseService.ts
   - reporter.ts
9. src/shared/
   - fixtures.ts exporting base Playwright test/expect with no app-specific fixtures yet
   - types.ts with only generic reusable types if needed

ARCHITECTURE RULES:
- POM = app-specific page objects created after discovery.
- Shared navigation/menu POM = MenuPage only when TEST_PLAN.md confirms a menu/navigation component exists.
- Service/Adapter = feature API clients created after API discovery.
- Template Method = src/core/BasePage.ts and src/core/BaseService.ts.
- Factory/Builder = only for discovered complex entities.
- Facade = feature flows created from TEST_PLAN.md.
- Singleton = src/core/env.ts.
- Observer = src/core/reporter.ts.
- DI = src/shared/fixtures.ts, expanded after real slices exist.

EXPORT NAMING:
- Page = <DiscoveredName>Page, e.g. MenuPage when a menu exists.
- Service = <DiscoveredName>Service.
- Flow = <DiscoveredName>Flow.
- Factory = <DiscoveredEntity>Factory only when real test data creation is needed.
- Builder = <DiscoveredEntity>Builder only when the entity is complex.
- env.ts exports frozen `env`.
- reporter.ts default export.

QUALITY RULES:
- No TODO placeholders.
- No feature imports in core.
- No app-specific assumptions in foundation files.
- Identifiers in English.
- Comments only when useful, in Spanish.
- Real compiling TypeScript.
- No waitForTimeout.
- Future locators: prefer getByRole, getByLabel, and getByTestId.

CODE STYLE RULES (control flow):
- Prefer guard clauses and early returns over if/else chains.
- No else after a block that returns.
- Avoid nesting beyond ~2 levels; extract a helper instead.
- For 3+ discrete cases, prefer switch or a lookup map over an if/else ladder.
- Example:
    // avoid
    if (ok) { doA(); } else { doB(); }
    // prefer
    if (!ok) { doB(); return; }
    doA();

DELIVERY:
Write the files, then run:
- pnpm install
- pnpm typecheck
Return only:
- created tree
- command results
- confirmation that no app-specific feature code was created
- next prompt to run: prompts/03-test-plan.md
```
