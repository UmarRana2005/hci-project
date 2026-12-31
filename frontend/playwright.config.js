import { defineConfig } from '@playwright/test';
import { API_PORT, databaseFile, PYTHON, SITE_PORT, WORKERS } from './tests/servers.js';

// Each worker gets its own back end, database and site, so tests cannot disturb each other.
// None of them use the ports or the database of the real site.
const servers = [];
for (let worker = 0; worker < WORKERS; worker += 1) {
  servers.push({
    command: `"${PYTHON}" -m uvicorn app.main:app --port ${API_PORT + worker} --log-level warning`,
    cwd: '../backend',
    url: `http://127.0.0.1:${API_PORT + worker}/docs`,
    env: { TAKHTI_DB: databaseFile(worker) },
  });
  servers.push({
    // --bypass-lock allows several servers at once. Each one has its own cache folder.
    command: `npx vite --port ${SITE_PORT + worker} --bypass-lock`,
    url: `http://localhost:${SITE_PORT + worker}`,
    env: { API_PORT: String(API_PORT + worker), CACHE_FOLDER: `node_modules/.vite-test-${worker}` },
  });
}

export default defineConfig({
  testDir: './tests',
  workers: WORKERS,
  fullyParallel: true,
  timeout: 20_000,
  expect: { timeout: 5_000 },
  reporter: 'list',
  use: { viewport: { width: 1280, height: 800 } },
  webServer: servers,
  projects: [
    { name: 'navigation', testMatch: /(navigation|main-task)\.spec\.js/ },
    { name: 'pictures', testMatch: /pictures\.spec\.js/ },
  ],
});
