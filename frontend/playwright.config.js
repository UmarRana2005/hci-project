import { defineConfig } from '@playwright/test';
import { READY_PORT, WORKERS } from './tests/servers.js';

export default defineConfig({
  testDir: './tests',
  workers: WORKERS,
  fullyParallel: true,
  timeout: 20_000,
  expect: { timeout: 5_000 },
  reporter: 'list',
  use: { viewport: { width: 1280, height: 800 } },
  webServer: {
    command: 'node tests/start-servers.js',
    url: `http://localhost:${READY_PORT}`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
  projects: [
    { name: 'navigation', testMatch: /[\\/](navigation|main-task|standards)\.spec\.js/ },
    { name: 'pictures', testMatch: /pictures\.spec\.js$/ },
  ],
});
