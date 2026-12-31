// The main task from start to finish, and the browser's own Back, refresh and typed addresses.
import { COURSE, expect, expectScreen, signIn, test, WORK } from './helpers.js';

const LINK = 'https://example.com/zoya/sql-queries';

async function pasteAndSubmit(page) {
  await page.getByLabel('Link to your work').click();
  await page.getByLabel('Link to your work').fill(LINK);
  await page.getByRole('button', { name: 'Submit assignment' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Submit' }).click();
  await expect(page.getByText('Submitted, on time')).toBeVisible();
}

test('Method A: from My work', async ({ page }) => {
  await signIn(page, 'Zoya');
  await page.goto('/my-work');
  await page.getByRole('link', { name: 'Write ten SQL queries' }).click();
  await expectScreen(page, 'S5');
  await pasteAndSubmit(page);
  await page.getByRole('link', { name: 'Back to My work' }).click();
  await expectScreen(page, 'S2');
  await expect(page.getByText('Write ten SQL queries')).toHaveCount(0);
});

test('Method B: through Courses', async ({ page }) => {
  await signIn(page, 'Zoya');
  await page.goto('/my-work');
  await page.getByRole('link', { name: 'Courses', exact: true }).click();
  await page.getByRole('link', { name: 'Open course Database Systems' }).click();
  await page.getByRole('link', { name: 'Write ten SQL queries' }).click();
  await pasteAndSubmit(page);
  await page.getByRole('link', { name: 'Back to Database Systems' }).click();
  await expectScreen(page, 'S4');
});

test('late work is accepted and labelled', async ({ page }) => {
  await signIn(page, 'Zoya');
  await page.goto(`/assignments/${WORK.notice}`);
  await page.getByLabel('Link to your work').fill(LINK);
  await page.getByRole('button', { name: 'Submit assignment' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Submit' }).click();
  await expect(page.getByText('Submitted, late')).toBeVisible();
});

test('Back button, refresh and a pasted address keep working', async ({ page }) => {
  await signIn(page, 'Zoya');
  await page.goto('/my-work');
  await page.getByRole('link', { name: 'Write ten SQL queries' }).click();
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
  await page.getByRole('link', { name: 'Write ten SQL queries' }).click();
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
