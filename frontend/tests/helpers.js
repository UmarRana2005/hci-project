import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { expect, test as base } from '@playwright/test';
import { BACKEND, databaseFile, PYTHON, SITE_PORT } from './servers.js';

export { expect };

export const table = JSON.parse(
  fs.readFileSync(path.resolve(import.meta.dirname, '../../docs/navigation-table.json'), 'utf-8'),
);

// Ids in the fresh sample data. They are always the same after a reset.
export const COURSE = { database: 1, web: 2, writing: 3, maths: 4 };
export const WORK = { erDiagram: 1, clinic: 2, sql: 3, notice: 9 };
export const ZOYA_CLINIC_SUBMISSION = 9;

const EMAIL = {
  Zoya: 'zoya.anjum@takhti.example',
  Taha: 'taha.javed@takhti.example',
  Danish: 'danish.latif@takhti.example',
  Farhana: 'farhana.siddiqui@takhti.example',
  Waqas: 'waqas.mirza@takhti.example',
};

const COPY = path.join(import.meta.dirname, 'copy_database.py');

// Every test starts with fresh sample data. Loading it takes 2 seconds, so each
// worker loads it once, keeps a clean copy, and copies it back before every test.
export const test = base.extend({
  cleanCopy: [
    async ({}, use, info) => {
      const file = databaseFile(info.parallelIndex);
      const clean = file.replace('.db', '-clean.db');
      execFileSync(PYTHON, ['-m', 'app.sample_data'], {
        cwd: BACKEND,
        env: { ...process.env, TAKHTI_DB: file },
      });
      execFileSync(PYTHON, [COPY, file, clean]);
      await use(clean);
    },
    { scope: 'worker' },
  ],
  baseURL: async ({}, use, info) => use(`http://localhost:${SITE_PORT + info.parallelIndex}`),
  page: async ({ page, cleanCopy }, use, info) => {
    execFileSync(PYTHON, [COPY, cleanCopy, databaseFile(info.parallelIndex)]);
    await use(page);
  },
});

export async function signIn(page, name) {
  const answer = await page.request.post('/api/sign-in', {
    data: { email: EMAIL[name], password: 'takhti123' },
  });
  expect(answer.ok()).toBe(true);
}

// Turns "/courses/:courseId" into a pattern and checks the address and the page.
export async function expectScreen(page, id) {
  const { route } = table.screens.find((screen) => screen.id === id);
  const pattern = new RegExp(`^${route.replace(/:\w+/g, '\\d+')}$`);
  await expect.poll(() => new URL(page.url()).pathname).toMatch(pattern);
  await expect(page.locator('h1')).not.toHaveText('Page not found');
}

// Finds a control the way a user does: by its visible label and what it looks like.
export async function findControl(page, type, label) {
  const dialogs = page.locator('dialog[open]');
  const area = (await dialogs.count()) > 0 ? dialogs.last() : page;
  // Some controls have extra text for screen readers after the visible label.
  const name = new RegExp(`^${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}( |$)`);

  let control;
  if (type === 'tab') control = page.locator('nav.tabs a', { hasText: name });
  if (type === 'menu item') control = page.locator('.account-menu a', { hasText: name });
  if (type === 'link') control = area.locator('a:not(.button):not(.tab)', { hasText: name });
  if (type === 'button') control = area.locator('button, a.button', { hasText: name });
  return control.first();
}
