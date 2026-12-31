// Takes the pictures for the report. Run it with:  npm run pictures
import path from 'node:path';
import { COURSE, expect, signIn, test, WORK, ZOYA_CLINIC_SUBMISSION } from './helpers.js';

const FOLDER = path.resolve(import.meta.dirname, '../../docs/screenshots/before');
const LINK = 'https://example.com/zoya/sql-queries';

const SCREENS = [
  { file: 'S1-sign-in', path: '/sign-in' },
  { file: 'S2-my-work', who: 'Zoya', path: '/my-work' },
  { file: 'S3-courses', who: 'Zoya', path: '/courses' },
  { file: 'S4-course-page', who: 'Zoya', path: `/courses/${COURSE.database}` },
  { file: 'S5-assignment', who: 'Zoya', path: `/assignments/${WORK.sql}` },
  { file: 'S6-to-mark', who: 'Farhana', path: '/teaching' },
  { file: 'S7-class-register', who: 'Farhana', path: `/teaching/courses/${COURSE.database}?open=${WORK.clinic}` },
  { file: 'S8-mark-submission', who: 'Farhana', path: `/teaching/submissions/${ZOYA_CLINIC_SUBMISSION}` },
];
const PHONE = { width: 390, height: 844 };

async function open(page, { who, path: address }) {
  if (who) await signIn(page, who);
  await page.goto(address);
  await expect(page.locator('h1')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

const save = (page, name, options) =>
  page.screenshot({ path: path.join(FOLDER, `${name}.png`), animations: 'disabled', ...options });

for (const screen of SCREENS) {
  test(screen.file, async ({ page }) => {
    await open(page, screen);
    await save(page, screen.file, { fullPage: true });
  });
}

for (const screen of SCREENS.filter(({ file }) => /^S[25]/.test(file))) {
  test(`${screen.file} on a phone`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await open(page, screen);
    await save(page, `${screen.file}-phone`);
  });
}

test('S5 dialog', async ({ page }) => {
  await open(page, SCREENS[4]);
  await page.getByLabel('Link to your work').fill(LINK);
  await page.getByRole('button', { name: 'Submit assignment' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await save(page, 'S5-assignment-dialog');
});
