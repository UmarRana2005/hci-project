// Takes the pictures of the final version. Run it with:  npm run pictures
// The pictures in docs/screenshots/before/ show the first version (git tag v1-before).
// They are not taken again here.
import path from 'node:path';
import { COURSE, expect, signIn, test, WORK, ZOYA_CLINIC_SUBMISSION } from './helpers.js';

const PICTURES = path.resolve(import.meta.dirname, '../../docs/screenshots');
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
  page.screenshot({ path: path.join(PICTURES, `${name}.png`), animations: 'disabled', ...options });

for (const screen of SCREENS) {
  test(screen.file, async ({ page }) => {
    await open(page, screen);
    await save(page, `after/${screen.file}`, { fullPage: true });
  });
}

for (const screen of SCREENS.filter(({ file }) => /^S[25]/.test(file))) {
  test(`${screen.file} on a phone`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await open(page, screen);
    await save(page, `after/${screen.file}-phone`);
  });
}

test('S5 opened with a Submit button', async ({ page }) => {
  await open(page, SCREENS[1]);
  await page.getByRole('link', { name: 'Submit Write ten SQL queries' }).click();
  await expect(page.getByLabel('Link to your work')).toBeFocused();
  await save(page, 'after/S5-assignment-cursor-in-link');
});

test('S5 submitted', async ({ page }) => {
  await open(page, SCREENS[4]);
  await page.getByLabel('Link to your work').fill(LINK);
  await page.getByRole('button', { name: 'Submit assignment' }).click();
  await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();
  await save(page, 'after/S5-assignment-submitted', { fullPage: true });
});

// ---------- Every state from the Required states table ----------

const press = (page, name) => page.getByRole('button', { name, exact: true }).click();
const see = (page, text) => expect(page.getByText(text).first()).toBeVisible();

const STATES = [
  // Empty
  { file: 'empty-S2-no-courses', who: 'Taha', path: '/my-work', see: 'You have no courses yet' },
  { file: 'empty-S2-nothing-due', who: 'Danish', path: '/my-work', see: 'Nothing is due' },
  {
    file: 'empty-S3-no-search-results',
    who: 'Zoya',
    path: '/courses',
    act: (page) => page.getByLabel('Search courses').fill('astronomy'),
    see: 'No course matches',
  },
  { file: 'empty-S4-no-assignments', who: 'Danish', path: `/courses/${COURSE.maths}`, see: 'No assignments yet' },
  { file: 'empty-S6-nothing-to-mark', who: 'Waqas', path: '/teaching', see: 'Nothing is waiting' },
  { file: 'empty-S7-no-assignments', who: 'Waqas', path: `/teaching/courses/${COURSE.maths}`, see: 'No assignments yet' },

  // Error
  {
    file: 'error-S1-wrong-details',
    path: '/sign-in',
    act: async (page) => {
      await page.getByLabel('Email').fill('zoya.anjum@takhti.example');
      await page.getByLabel('Password').fill('wrong');
      await press(page, 'Sign in');
    },
    see: 'email or password is wrong',
  },
  { file: 'error-S3-course-full', who: 'Zoya', path: '/courses', see: 'All 5 places are taken' },
  {
    file: 'error-S5-invalid-link',
    who: 'Zoya',
    path: `/assignments/${WORK.sql}`,
    act: async (page) => {
      await page.getByLabel('Link to your work').fill('drive.google.com/my-file');
      await press(page, 'Submit assignment');
    },
    see: 'does not start with http://',
  },
  {
    file: 'error-S5-connection-lost',
    who: 'Zoya',
    path: `/assignments/${WORK.sql}?demo=offline-save`,
    act: async (page) => {
      await page.getByLabel('Link to your work').fill(LINK);
      await press(page, 'Submit assignment');
    },
    see: 'your work was not submitted',
  },
  {
    file: 'error-S7-bad-due-date',
    isDialog: true,
    who: 'Farhana',
    path: `/teaching/courses/${COURSE.database}`,
    act: async (page) => {
      await press(page, 'Set an assignment');
      await page.getByLabel('Title').fill('Design an index');
      await page.getByLabel('Due date').fill('2020-01-01');
      await page.getByLabel('Total marks').fill('10');
      await press(page, 'Set assignment');
    },
    see: 'This date is in the past',
  },
  {
    file: 'error-S8-mark-out-of-range',
    who: 'Farhana',
    path: `/teaching/submissions/${ZOYA_CLINIC_SUBMISSION}`,
    act: async (page) => {
      await page.getByLabel('Mark', { exact: true }).fill('25');
      await press(page, 'Save mark');
    },
    see: 'from 0 to 20',
  },
  { file: 'error-S2-cannot-load', who: 'Zoya', path: '/my-work?demo=offline', see: 'The connection was lost' },
  { file: 'error-page-not-found', who: 'Zoya', path: '/no-such-page', see: 'Page not found' },

  // Submitted late, which is not an error
  {
    file: 'late-S5-submitted-late',
    who: 'Zoya',
    path: `/assignments/${WORK.notice}`,
    act: async (page) => {
      await page.getByLabel('Link to your work').fill(LINK);
      await press(page, 'Submit assignment');
    },
    see: 'Submitted, late',
  },
  { file: 'marked-S5-mark-and-comment', who: 'Zoya', path: `/assignments/${WORK.erDiagram}`, see: 'Marked, 17 out of 20' },
];

for (const state of STATES) {
  test(state.file, async ({ page }) => {
    await open(page, state);
    await state.act?.(page);
    await see(page, state.see);
    await save(page, `states/${state.file}`, { fullPage: !state.isDialog });
  });
}

// Loading: S2 to S8 with every answer 2.5 seconds late
for (const screen of SCREENS.slice(1)) {
  const id = screen.file.slice(0, 2);
  test(`loading ${id}`, async ({ page }) => {
    await signIn(page, screen.who);
    await page.goto(screen.path.split('?')[0] + '?demo=slow');
    await expect(page.locator('.grey').first()).toBeVisible();
    await save(page, `states/loading-${id}`);
  });
}
