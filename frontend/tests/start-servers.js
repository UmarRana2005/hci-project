// Starts every test server at the same time. Playwright runs this by itself.
// Each worker gets its own back end, database and site, so tests cannot disturb
// each other. None of them use the ports or the database of the real site.
import { spawn } from 'node:child_process';
import http from 'node:http';
import path from 'node:path';
import { API_PORT, BACKEND, databaseFile, PYTHON, READY_PORT, SITE_PORT, WORKERS } from './servers.js';

const FRONTEND = path.resolve(import.meta.dirname, '..');
const VITE = path.join(FRONTEND, 'node_modules', 'vite', 'bin', 'vite.js');

function start(program, args, cwd, env) {
  const child = spawn(program, args, { cwd, env: { ...process.env, ...env }, stdio: 'inherit' });
  process.on('exit', () => child.kill());
}

async function waitFor(url) {
  while (true) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // Not ready yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
}

const addresses = [];
for (let worker = 0; worker < WORKERS; worker += 1) {
  const apiPort = String(API_PORT + worker);
  const sitePort = String(SITE_PORT + worker);
  start(PYTHON, ['-m', 'uvicorn', 'app.main:app', '--port', apiPort, '--log-level', 'warning'], BACKEND, {
    TAKHTI_DB: databaseFile(worker),
  });
  // --bypass-lock allows several servers at once. Each one has its own cache folder.
  start(process.execPath, [VITE, '--port', sitePort, '--bypass-lock', '--logLevel', 'warn'], FRONTEND, {
    API_PORT: apiPort,
    CACHE_FOLDER: `node_modules/.vite-test-${worker}`,
  });
  addresses.push(`http://127.0.0.1:${apiPort}/docs`, `http://localhost:${sitePort}`);
}

await Promise.all(addresses.map(waitFor));

// Playwright waits for this address before it starts the tests.
http.createServer((_request, response) => response.end('ready')).listen(READY_PORT);
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit());
