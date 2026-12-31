// Walks through every row of docs/navigation-table.json.
// If the table and the site disagree, a test here fails.
import { COURSE, expect, expectScreen, findControl, signIn, table, test, WORK, ZOYA_CLINIC_SUBMISSION } from './helpers.js';

const LINK = 'https://example.com/zoya/new-work';

// How to open each screen when a row does not say otherwise.
const OPEN = {
  S1: { path: '/sign-in' },
  S2: { who: 'Zoya', path: '/my-work' },
  S3: { who: 'Zoya', path: '/courses' },
  S4: { who: 'Zoya', path: `/courses/${COURSE.database}` },
  S5: { who: 'Zoya', path: `/assignments/${WORK.sql}` },
  S6: { who: 'Farhana', path: '/teaching' },
  S7: { who: 'Farhana', path: `/teaching/courses/${COURSE.database}` },
  S8: { who: 'Farhana', path: `/teaching/submissions/${ZOYA_CLINIC_SUBMISSION}` },
};

// ---------- Small steps used by several rows ----------

const press = async (page, type, label) => (await findControl(page, type, label)).click();
const openAccountMenu = (page) => page.locator('.account > button').click();
const openRow = (page) =>
  page.getByRole('button', { name: 'Show students for Normalise the clinic tables' }).click();

async function fillSignIn(page, email, password = 'takhti123') {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
}
const typeLink = (page) => page.getByLabel('Link to your work').fill(LINK);
async function sendWork(page) {
  await typeLink(page);
  await press(page, 'button', 'Submit assignment');
}
async function submitWork(page) {
  await sendWork(page);
  await expect(page.getByText('Submitted, on time')).toBeVisible();
}
async function expectCursorInLink(page) {
  await expect(page.getByLabel('Link to your work')).toBeFocused();
  await expect(page.getByRole('button', { name: 'Submit assignment' })).toBeInViewport({ ratio: 1 });
}
async function fillAssignment(page) {
  await press(page, 'button', 'Set an assignment');
  await page.getByLabel('Title').fill('Design an index');
  await page.getByLabel('Due date').fill('2099-01-01');
  await page.getByLabel('Total marks').fill('10');
}

// The first "Try again" row in the table needs a failed page. The second needs a failed save.
const FAIL_TO_SAVE = {
  S1: async (page) => {
    await fillSignIn(page, 'zoya.anjum@takhti.example');
    await press(page, 'button', 'Sign in');
  },
  S3: (page) => press(page, 'button', 'Enrol'),
  S5: sendWork,
  S7: async (page) => {
    await fillAssignment(page);
    await press(page, 'button', 'Set assignment');
  },
  S8: async (page) => {
    await page.getByLabel('Mark', { exact: true }).fill('15');
    await press(page, 'button', 'Save mark');
  },
};

// ---------- One walk for each row ----------
// text:    the real label, when the table has [square brackets]
// who, path: where to start, if it is not the usual place
// before:  steps that make the condition in the table true
// lands:   the screen to expect, when the table does not name one
// after:   what must be true at the end

const WALKS = {
  N01: {},
  N02: {},
  N03: {},
  N04: { text: 'Web Programming', after: (page) => expect(page.locator('h1')).toHaveText('Web Programming') },
  N05: {
    text: { student: 'Zoya Anjum, student', teacher: 'Farhana Siddiqui, teacher' },
    after: async (page) => {
      await expect(page.locator('.account-menu')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('.account-menu')).toBeHidden();
    },
  },
  N06: { before: openAccountMenu, after: (page) => expect(page.locator('h1')).toHaveText('Sign in') },
  N07: {
    before: async (page) => (await findControl(page, 'link', 'Skip to main content')).focus(),
    after: (page) => expect(page.locator('#main')).toBeFocused(),
  },
  N08: {
    query: '?demo=offline',
    after: (page) => expect(page.getByRole('alert')).toContainText('connection was lost'),
  },
  N09: {
    query: '?demo=offline-save',
    before: async (page, screen) => {
      await FAIL_TO_SAVE[screen](page);
      await expect(page.getByRole('alert')).toContainText('connection was lost');
    },
    lands: 'any',
    after: (page) => expect(page.getByRole('alert')).toHaveCount(0),
  },

  N10: { before: (page) => fillSignIn(page, 'zoya.anjum@takhti.example') },
  N11: { before: (page) => fillSignIn(page, 'farhana.siddiqui@takhti.example') },
  N12: {
    path: `/courses/${COURSE.database}`,
    before: (page) => fillSignIn(page, 'zoya.anjum@takhti.example'),
    lands: 'S4',
  },
  N13: {
    before: (page) => fillSignIn(page, 'zoya.anjum@takhti.example', 'wrong'),
    after: async (page) => {
      await expect(page.getByRole('alert')).toContainText('email or password is wrong');
      await expect(page.getByLabel('Email')).toHaveValue('zoya.anjum@takhti.example');
    },
  },
  N14: {
    text: 'Taha Javed, new student',
    after: (page) => expect(page.getByLabel('Email')).toHaveValue('taha.javed@takhti.example'),
  },

  N15: { text: 'Write ten SQL queries', after: (page) => expect(page.locator('h1')).toBeFocused() },
  N16: { after: expectCursorInLink },
  N17: {},
  N18: { who: 'Taha' },

  N19: {},
  N20: { after: (page) => expect(page.getByRole('button', { name: 'Undo' })).toBeVisible() },
  N21: {
    // The sample data has too few students to fill the course, so the answer is faked here.
    // The real rule is tested in backend/tests/test_student.py.
    before: async (page) => {
      await page.route('**/enrolment', (route) =>
        route.fulfill({
          status: 409,
          json: { detail: { message: 'Web Programming is full.', field: null } },
        }),
      );
    },
    after: async (page) => {
      await expect(page.getByRole('alert')).toContainText('is full');
      await expect(page.getByText('All 8 places are taken')).toBeVisible();
    },
  },
  N22: {
    before: (page) => press(page, 'button', 'Enrol'),
    after: (page) => expect(page.getByRole('button', { name: 'Enrol in Web Programming' })).toBeVisible(),
  },
  N23: {
    before: (page) => page.getByLabel('Search courses').fill('astronomy'),
    after: (page) => expect(page.getByRole('heading', { name: 'Web Programming' })).toBeVisible(),
  },

  N24: {},
  N25: {},
  N26: { text: 'Write ten SQL queries' },
  N27: { after: expectCursorInLink },

  N28: { path: '/my-work', before: (page) => press(page, 'link', 'Write ten SQL queries') },
  N29: { text: 'Back to Database Systems' },
  N30: {},
  N31: { text: 'Database Systems' },
  N32: {
    before: typeLink,
    after: async (page) => {
      await expect(page.getByText('Submitted, on time')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();
    },
  },
  N33: {
    before: (page) => page.getByLabel('Link to your work').fill('my homework'),
    after: async (page) => {
      await expect(page.locator('.field-error')).toContainText('http://');
      await expect(page.getByLabel('Link to your work')).toHaveValue('my homework');
      await expect(page.getByLabel('Link to your work')).toBeFocused();
    },
  },
  N34: {
    query: '?demo=offline-save',
    before: typeLink,
    after: async (page) => {
      await expect(page.getByRole('alert')).toContainText('connection was lost');
      await expect(page.getByLabel('Link to your work')).toHaveValue(LINK);
      await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
    },
  },
  N35: {
    before: submitWork,
    after: async (page) => {
      await expect(page.getByText('Your work is not submitted now.')).toBeVisible();
      await expect(page.getByText('Not submitted', { exact: true })).toBeVisible();
      await expect(page.getByLabel('Link to your work')).toHaveValue(LINK);
      await expect(page.getByLabel('Link to your work')).toBeFocused();
    },
  },
  N36: {
    // The teacher's mark is faked here. The real rule is tested in backend/tests/test_student.py.
    before: async (page) => {
      await submitWork(page);
      await page.route('**/submission', (route) =>
        route.fulfill({
          status: 409,
          json: { detail: { message: 'This work is already marked, so it cannot be undone.', field: null } },
        }),
      );
      await page.route('**/api/assignments/*', async (route) => {
        const answer = await route.fetch();
        const work = await answer.json();
        await route.fulfill({ json: { ...work, submission: { ...work.submission, mark: 16, comment: 'Good' } } });
      });
    },
    after: async (page) => {
      await expect(page.getByRole('alert')).toContainText('already marked');
      await expect(page.getByText('Marked, 16 out of 20')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Undo' })).toHaveCount(0);
    },
  },
  N37: {
    path: `/assignments/${WORK.clinic}`,
    query: '?demo=offline-save',
    before: (page) => expect(page.getByText('Submitted, on time')).toBeVisible(),
    after: async (page) => {
      await expect(page.getByRole('alert')).toContainText('your work is still submitted');
      await press(page, 'button', 'Try again');
      await expect(page.getByLabel('Link to your work')).toHaveValue(/example\.com/);
    },
  },
  N38: { before: submitWork, after: (page) => expect(page.getByLabel('Link to your work')).toHaveValue(LINK) },
  N39: {
    before: async (page) => {
      await submitWork(page);
      await press(page, 'button', 'Replace link');
    },
    after: (page) => expect(page.getByText('Submitted, on time')).toBeVisible(),
  },
  N40: { path: `/assignments/${WORK.erDiagram}`, text: 'https://example.com/zoya/draw-an-er-diagram-for-a-library', newTab: true },
  N41: {
    before: async (page) => {
      await page.getByLabel('Link to your work').fill(LINK);
      await press(page, 'tab', 'My work');
    },
    after: (page) => expect(page.getByLabel('Link to your work')).toHaveValue(LINK),
  },
  N42: {
    before: async (page) => {
      await page.getByLabel('Link to your work').fill(LINK);
      await press(page, 'tab', 'My work');
    },
    lands: 'S2',
  },

  N43: {},
  N44: { who: 'Waqas', text: 'Technical Writing' },

  N45: {},
  N46: { after: (page) => expect(page.locator('.student-list')).toBeVisible() },
  N47: { before: openRow, after: (page) => expect(page.locator('.student-list')).toHaveCount(0) },
  N48: { before: openRow },
  N49: { before: openRow, after: (page) => expect(page.getByLabel('Mark', { exact: true })).toHaveValue('18') },
  N50: { after: (page) => expect(page.getByRole('dialog', { name: 'Set an assignment' })).toBeVisible() },
  N51: {
    before: fillAssignment,
    after: (page) => expect(page.locator('.register').getByText('Design an index', { exact: true })).toBeVisible(),
  },
  N52: {
    before: async (page) => {
      await fillAssignment(page);
      await page.getByLabel('Due date').fill('2020-01-01');
      await page.getByLabel('Title').fill('');
    },
    after: async (page) => {
      await expect(page.getByText('Enter a title.')).toBeVisible();
      await expect(page.getByText('This date is in the past.')).toBeVisible();
    },
  },
  N53: {
    before: (page) => press(page, 'button', 'Set an assignment'),
    after: (page) => expect(page.getByRole('dialog')).toHaveCount(0),
  },
  N54: {
    before: async (page) => {
      await fillAssignment(page);
      await press(page, 'button', 'Cancel');
    },
    after: (page) => expect(page.getByLabel('Title')).toHaveValue('Design an index'),
  },
  N55: {
    before: async (page) => {
      await fillAssignment(page);
      await page.keyboard.press('Escape');
    },
    after: (page) => expect(page.getByRole('dialog')).toHaveCount(0),
  },

  N56: {},
  N57: {
    path: OPEN.S7.path,
    before: async (page) => {
      await openRow(page);
      await press(page, 'button', 'Mark');
    },
    text: 'Back to Database Systems',
    // The row that the teacher was working in is still open.
    after: (page) => expect(page.locator('.student-list')).toBeVisible(),
  },
  N58: {},
  N59: { text: 'Database Systems' },
  N60: { text: 'https://example.com/zoya/normalise-the-clinic-tables', newTab: true },
  N61: {
    before: (page) => page.getByLabel('Mark', { exact: true }).fill('15'),
    after: (page) => expect(page.getByText('Mark saved: 15 out of 20.')).toBeVisible(),
  },
  N62: {
    before: (page) => page.getByLabel('Mark', { exact: true }).fill('15'),
    after: async (page) => {
      await expect(page.getByText('This is the next submission')).toBeVisible();
      await expect(page.getByLabel('Mark', { exact: true })).toHaveValue('');
    },
  },
  N63: {
    // Mark everything else first, so that this is the last one.
    before: async (page) => {
      const waiting = await (await page.request.get('/api/teaching/to-mark')).json();
      for (const { id } of waiting.filter((item) => item.id !== ZOYA_CLINIC_SUBMISSION)) {
        await page.request.put(`/api/teaching/submissions/${id}/mark`, { data: { mark: 10 } });
      }
      await page.getByLabel('Mark', { exact: true }).fill('15');
    },
    after: (page) => expect(page.getByText('Nothing is waiting to be marked.')).toBeVisible(),
  },
  N64: {
    text: ['Save mark', 'Save and open next'],
    before: (page) => page.getByLabel('Mark', { exact: true }).fill('25'),
    after: async (page) => {
      await expect(page.locator('.field-error')).toContainText('from 0 to 20');
      await expect(page.getByLabel('Mark', { exact: true })).toHaveValue('25');
    },
  },
  N65: {
    before: async (page) => {
      await page.getByLabel('Comment').fill('Good work');
      await press(page, 'tab', 'To mark');
    },
    after: (page) => expect(page.getByLabel('Comment')).toHaveValue('Good work'),
  },
  N66: {
    before: async (page) => {
      await page.getByLabel('Comment').fill('Good work');
      await press(page, 'tab', 'To mark');
    },
    lands: 'S6',
  },

  // A student opens a teacher address, and a teacher opens an unknown one.
  N67: { who: 'Zoya', path: '/teaching', notFound: true },
  N68: { who: 'Farhana', path: '/no-such-page', notFound: true },
};

// ---------- The tests ----------

test('every row of the table has a walk', async () => {
  expect(table.rows.map((row) => row.id)).toEqual(Object.keys(WALKS));
});

for (const row of table.rows) {
  const walk = WALKS[row.id];
  if (!walk) continue;

  for (const screen of row.screens) {
    test(`${row.id} ${screen}: ${row.label} → ${row.target}`, async ({ page, context }) => {
      const start = { ...OPEN[screen], ...walk };
      if (start.who) await signIn(page, start.who);
      await page.goto(start.path + (walk.query ?? ''));
      if (walk.notFound) await expect(page.locator('h1')).toHaveText('Page not found');
      else if (!walk.query) await expect(page.locator('h1')).toBeVisible();
      await walk.before?.(page, screen);

      const role = table.screens.find((item) => item.id === screen)?.role;
      const labels = [walk.text?.[role] ?? walk.text ?? row.label].flat();

      for (const label of labels) {
        const control = await findControl(page, row.type, label);
        await expect(control).toBeVisible();

        if (walk.newTab) {
          await context.route('https://example.com/**', (route) => route.fulfill({ body: 'work' }));
          const [tab] = await Promise.all([context.waitForEvent('page'), control.click()]);
          expect(tab.url()).toContain('https://example.com/');
          await expect(page.getByText('Opens in a new tab')).toBeVisible();
          return;
        }

        await (row.id === 'N07' ? control.press('Enter') : control.click());
        const target = walk.lands ?? (row.target === 'same screen' ? screen : row.target);
        if (target !== 'any') await expectScreen(page, target);
        await walk.after?.(page, screen);
      }
    });
  }
}

// The other direction: every control on the screen must be in the table.
const [WITH_BRACKETS, PLAIN] = [/\[.*?\]/g, /[.*+?^${}()|\\]/g];
for (const [screen, { who, path }] of Object.entries(OPEN)) {
  test(`${screen}: every control on the screen is in the table`, async ({ page }) => {
    if (who) await signIn(page, who);
    await page.goto(path);
    await expect(page.locator('h1')).toBeVisible();
    if (screen === 'S7') await openRow(page);

    const known = table.rows
      .filter((row) => row.screens.includes(screen))
      .flatMap((row) => row.label.split(' or '))
      .map((label) => new RegExp(`^${label.replace(PLAIN, '\\$&').replace(WITH_BRACKETS, '.+')}$`));

    const labels = await page.locator('a, button').evaluateAll((controls) =>
      controls.map((control) => {
        const copy = control.cloneNode(true);
        copy.querySelectorAll('.hidden-text').forEach((extra) => extra.remove());
        return copy.textContent.trim();
      }),
    );
    expect(labels.length).toBeGreaterThan(0);
    for (const label of labels) {
      expect(known.some((pattern) => pattern.test(label)), `"${label}" is not in the table`).toBe(true);
    }
  });
}
