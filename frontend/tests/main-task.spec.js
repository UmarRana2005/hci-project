// The main task from start to finish, and the browser's own Back, refresh and typed addresses.
import { COURSE, expect, expectScreen, signIn, test, WORK, ZOYA_CLINIC_SUBMISSION } from './helpers.js';

const LINK = 'https://example.com/zoya/sql-queries';

// These are the steps that docs/goms.md counts: two clicks and two key presses.
// The cursor must already be in the link field, so the test does not click it.
async function pasteAndSubmit(page, method) {
  await expect(page.getByLabel('Link to your work')).toBeFocused();
  await page.keyboard.press('Control+V');
  await expect(page.getByLabel('Link to your work')).toHaveValue(LINK);
  await page.getByRole('button', { name: 'Submit assignment' }).click();
  await expect(page.getByText('Submitted, on time')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();
  const { clicks, keys } = await page.evaluate(() => window.counted);
  expect({ clicks, keys }).toEqual({ clicks: method === 'A' ? 2 : 4, keys: 2 });
}

// Starts on S2 with the link copied, and counts every click and key press.
async function startWithLinkCopied(page, context) {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await signIn(page, 'Zoya');
  await page.goto('/my-work');
  await expect(page.locator('h1')).toHaveText('My work');
  await page.evaluate(async (link) => {
    await navigator.clipboard.writeText(link);
    window.counted = { clicks: 0, keys: 0 };
    document.addEventListener('mousedown', () => (window.counted.clicks += 1), true);
    document.addEventListener('keydown', () => (window.counted.keys += 1), true);
  }, LINK);
}

for (const height of [800, 620]) {
  test(`Method A: from My work, window ${height} px high`, async ({ page, context }) => {
    await page.setViewportSize({ width: 1280, height });
    await startWithLinkCopied(page, context);
    await page.getByRole('link', { name: 'Submit Write ten SQL queries' }).click();
    await expectScreen(page, 'S5');
    await expect(page.getByRole('button', { name: 'Submit assignment' })).toBeInViewport({ ratio: 1 });
    await pasteAndSubmit(page, 'A');
    await page.getByRole('link', { name: 'Back to My work' }).click();
    await expectScreen(page, 'S2');
    await expect(page.getByText('Write ten SQL queries')).toHaveCount(0);
  });
}

test('Method B: through Courses', async ({ page, context }) => {
  await startWithLinkCopied(page, context);
  await page.getByRole('link', { name: 'Courses', exact: true }).click();
  await page.getByRole('link', { name: 'Open course Database Systems' }).click();
  await page.getByRole('link', { name: 'Submit Write ten SQL queries' }).click();
  await pasteAndSubmit(page, 'B');
  await page.getByRole('link', { name: 'Back to Database Systems' }).click();
  await expectScreen(page, 'S4');
});

test('error path: a link that is not valid can be corrected', async ({ page }) => {
  await signIn(page, 'Zoya');
  await page.goto(`/assignments/${WORK.sql}`);
  const field = page.getByLabel('Link to your work');
  await field.fill('drive.google.com/my-file');
  await page.getByRole('button', { name: 'Submit assignment' }).click();
  await expect(page.locator('.field-error')).toContainText('http://');
  await expect(field).toHaveValue('drive.google.com/my-file');
  await expect(field).toBeFocused();
  await field.fill(LINK);
  await page.getByRole('button', { name: 'Submit assignment' }).click();
  await expect(page.getByText('Submitted, on time')).toBeVisible();
});

test('error path: the connection is lost, then Try again works', async ({ page }) => {
  await signIn(page, 'Zoya');
  await page.goto(`/assignments/${WORK.sql}?demo=offline-save`);
  await page.getByLabel('Link to your work').fill(LINK);
  await page.getByLabel('Note to your teacher').fill('Query 9 is long');
  await page.getByRole('button', { name: 'Submit assignment' }).click();
  await expect(page.getByRole('alert')).toContainText('your work was not submitted');
  await expect(page.getByRole('button', { name: 'Try again' })).toBeInViewport({ ratio: 1 });
  await expect(page.getByLabel('Link to your work')).toHaveValue(LINK);
  await expect(page.getByLabel('Note to your teacher')).toHaveValue('Query 9 is long');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('Submitted, on time')).toBeVisible();
});

test('late work is accepted, labelled and can be undone', async ({ page }) => {
  await signIn(page, 'Zoya');
  await page.goto(`/assignments/${WORK.notice}`);
  await page.getByLabel('Link to your work').fill(LINK);
  await page.getByRole('button', { name: 'Submit assignment' }).click();
  await expect(page.getByText('Submitted, late')).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByText('Overdue', { exact: true })).toBeVisible();
  await page.reload(); // the back end agrees, and an undone link is not kept
  await expect(page.getByLabel('Link to your work')).toHaveValue('');
});

test('Undo stays after a refresh, until the work is marked', async ({ page }) => {
  await signIn(page, 'Zoya');
  await page.goto(`/assignments/${WORK.clinic}`);
  await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();
  await signIn(page, 'Farhana');
  await page.request.put(`/api/teaching/submissions/${ZOYA_CLINIC_SUBMISSION}/mark`, { data: { mark: 12 } });
  await signIn(page, 'Zoya');
  await page.reload();
  await expect(page.getByText('Marked, 12 out of 20')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Undo' })).toHaveCount(0);
});

test('a double click on Submit assignment does not press Undo', async ({ page }) => {
  await signIn(page, 'Zoya');
  await page.goto(`/assignments/${WORK.sql}`);
  await page.getByLabel('Link to your work').fill(LINK);
  await page.getByRole('button', { name: 'Submit assignment' }).dblclick({ delay: 100 });
  await expect(page.getByText('Submitted, on time')).toBeVisible();
  await page.waitForTimeout(500);
  await expect(page.getByText('Submitted, on time')).toBeVisible();
});

test('Back button, refresh and a pasted address keep working', async ({ page }) => {
  await signIn(page, 'Zoya');
  await page.goto('/my-work');
  await page.getByRole('link', { name: 'Write ten SQL queries', exact: true }).click();
  await page.reload();
  await expect(page.getByRole('link', { name: 'Back to My work' })).toBeVisible();
  await page.goBack();
  await expectScreen(page, 'S2');
  await page.goto(`/assignments/${WORK.sql}`);
  await expect(page.getByRole('link', { name: 'Back to Database Systems' })).toBeVisible();
});

test("someone else's page shows Page not found", async ({ page }) => {
  await signIn(page, 'Zoya');
  await page.goto(`/courses/${COURSE.web}`); // not enrolled
  await expect(page.locator('h1')).toHaveText('Page not found');
  await signIn(page, 'Waqas');
  await page.goto(`/teaching/courses/${COURSE.database}`); // another teacher's course
  await expect(page.locator('h1')).toHaveText('Page not found');
});

test('the browser Back button also asks about unsaved text', async ({ page }) => {
  await signIn(page, 'Zoya');
  await page.goto('/my-work');
  await page.getByRole('link', { name: 'Write ten SQL queries', exact: true }).click();
  await page.getByLabel('Note to your teacher').fill('Half a note');
  await page.goBack();
  await page.getByRole('dialog').getByRole('button', { name: 'Keep editing' }).click();
  await expect(page.getByLabel('Note to your teacher')).toHaveValue('Half a note');
});

test('dialogs keep the keyboard and give it back', async ({ page }) => {
  await signIn(page, 'Farhana');
  await page.goto(`/teaching/courses/${COURSE.database}`);
  const opener = page.getByRole('button', { name: 'Set an assignment' });
  await opener.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(opener).toBeFocused();
});

// The way back from every screen. S1 is the way out, so it has none.
const WAY_BACK = [
  { who: 'Zoya', from: '/courses', press: 'My work', to: 'S2' }, // S3
  { who: 'Zoya', from: '/my-work', press: 'Courses', to: 'S3' }, // S2
  { who: 'Zoya', from: `/courses/${COURSE.database}`, press: 'Back to Courses', to: 'S3' }, // S4
  { who: 'Zoya', from: `/assignments/${WORK.sql}`, press: 'Back to Database Systems', to: 'S4' }, // S5
  { who: 'Farhana', from: '/teaching', press: 'Database Systems', to: 'S7' }, // S6
  { who: 'Farhana', from: `/teaching/courses/${COURSE.web}`, press: 'To mark', to: 'S6' }, // S7
  { who: 'Farhana', from: `/teaching/submissions/${ZOYA_CLINIC_SUBMISSION}`, press: 'Back to To mark', to: 'S6' }, // S8
];

for (const { who, from, press, to } of WAY_BACK) {
  test(`way back: ${from} → ${to}`, async ({ page }) => {
    await signIn(page, who);
    await page.goto(from);
    await page.getByRole('link', { name: press, exact: true }).first().click();
    await expectScreen(page, to);
  });
}
