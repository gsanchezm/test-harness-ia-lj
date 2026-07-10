import { defineConfig, devices } from '@playwright/test';
import { env } from './src/core/env';

// Configuracion raiz de Playwright.
// Dos proyectos separados (UI y API) con URLs base tomadas del entorno.
export default defineConfig({
  testDir: './src/tests',
  fullyParallel: true,
  forbidOnly: env.ci,
  retries: env.ci ? 2 : 0,
  workers: env.ci ? 1 : undefined,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['./src/core/reporter.ts'],
  ],
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'ui-chromium',
      testMatch: '**/*.spec.ts',
      // Evita que las specs de API caigan tambien en el proyecto de UI.
      testIgnore: '**/*.api.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: env.baseUrl,
        headless: env.headless,
      },
    },
    {
      name: 'api',
      testMatch: '**/*.api.spec.ts',
      use: {
        baseURL: env.apiUrl,
      },
    },
  ],
});
