// Measures text contrast, control height and keyboard use on all 8 screens.
// The results are printed, and are written down in docs/design-standards.md.
import { COURSE, expect, expectScreen, signIn, test, WORK, ZOYA_CLINIC_SUBMISSION } from './helpers.js';

const LINK = 'https://example.com/zoya/sql-queries';
const SCREENS = {
  S1: { path: '/sign-in' },
  S2: { who: 'Zoya', path: '/my-work' },
  S3: { who: 'Zoya', path: '/courses' },
  S4: { who: 'Zoya', path: `/courses/${COURSE.database}` },
  S5: { who: 'Zoya', path: `/assignments/${WORK.sql}` },
  S6: { who: 'Farhana', path: '/teaching' },
  S7: { who: 'Farhana', path: `/teaching/courses/${COURSE.database}?open=${WORK.clinic}` },
  S8: { who: 'Farhana', path: `/teaching/submissions/${ZOYA_CLINIC_SUBMISSION}` },
};

// Runs in the page. Compares every piece of text with the colour behind it.
function measureText() {
  const numbers = (colour) => colour.match(/[\d.]+/g).map(Number);
  const light = ([r, g, b]) => {
    const [x, y, z] = [r, g, b].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * x + 0.7152 * y + 0.0722 * z;
  };
  const behind = (element) => {
    for (let node = element; node; node = node.parentElement) {
      const colour = numbers(getComputedStyle(node).backgroundColor);
      if (colour.length === 3 || colour[3] === 1) return colour;
    }
    return [255, 255, 255];
  };

  const results = [];
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const element = texts.currentNode.parentElement;
    const text = texts.currentNode.textContent.trim();
    if (!text || !element.checkVisibility() || element.closest('.hidden-text, .skip-link, script, style')) continue;
    const [a, b] = [light(numbers(getComputedStyle(element).color)), light(behind(element))];
    results.push({ text, contrast: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) });
  }
  return results.sort((x, y) => x.contrast - y.contrast);
}

const SIZES = {
  desktop: { width: 1280, height: 800 },
  phone: { width: 390, height: 844 },
};

// Runs in the page. Describes the control that has the focus now.
function focusedControl() {
  const element = document.activeElement;
  if (!element || element === document.body) return null;
  const style = getComputedStyle(element);
  const box = element.getBoundingClientRect();
  // On a phone the tabs lie over the bottom of the page and must not cover a control.
  const tabs = document.querySelector('.tabs');
  const covered = tabs && getComputedStyle(tabs).position === 'fixed' && !tabs.contains(element);
  const bottom = covered ? tabs.getBoundingClientRect().top : window.innerHeight;
  return {
    number: [...document.querySelectorAll('a[href], button, input, textarea')].indexOf(element),
    ring: element.matches(':focus-visible') && style.outlineStyle === 'solid' ? parseFloat(style.outlineWidth) : 0,
    onScreen: box.top >= 0 && box.left >= 0 && box.bottom <= bottom && box.right <= window.innerWidth,
    text: element.textContent.trim() || element.id,
  };
}

const CASES = Object.entries(SCREENS).flatMap(([id, screen]) =>
  Object.keys(SIZES).map((size) => ({ id, size, ...screen })),
);

for (const { id, size, who, path } of CASES) {
  test(`${id} ${size}: contrast, control height and keyboard`, async ({ page }) => {
    await page.setViewportSize(SIZES[size]);
    if (who) await signIn(page, who);
    await page.goto(path);
    await expect(page.locator('h1')).toBeVisible();

    const texts = await page.evaluate(measureText);
    expect(texts.length).toBeGreaterThan(0);
    expect(texts[0].contrast, `"${texts[0].text}"`).toBeGreaterThanOrEqual(4.5);

    // Tabs, buttons, fields and links drawn as buttons. Links inside text are not included.
    const heights = await page
      .locator('.tab, .button, input, textarea')
      .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().height));
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);

    // Press Tab until the keyboard has left the page. Every control must have had its turn.
    const count = await page.locator('a[href], button, input, textarea').count();
    const visited = [];
    for (let i = 0; i < count; i += 1) {
      await page.keyboard.press('Tab');
      const control = await page.evaluate(focusedControl);
      expect(control, `Tab press ${i + 1}`).not.toBeNull();
      expect(control.ring, `focus ring on "${control.text}"`).toBeGreaterThanOrEqual(3);
      expect(control.onScreen, `"${control.text}" is on the screen`).toBe(true);
      visited.push(control.number);
    }
    expect(visited).toEqual([...Array(count).keys()]); // all of them, in reading order

    console.log(
      `${id} ${size} | texts ${texts.length} | lowest contrast ${texts[0].contrast.toFixed(2)} ("${texts[0].text}")` +
        ` | lowest control ${Math.min(...heights)} px | reached with Tab ${visited.length} of ${count}`,
    );
  });
}

test('main task with the keyboard only', async ({ page }) => {
  await page.goto('/sign-in');
  await page.getByLabel('Email').focus();
  await page.keyboard.type('zoya.anjum@takhti.example');
  await page.keyboard.press('Tab');
  await page.keyboard.type('takhti123');
  await page.keyboard.press('Enter');
  await expectScreen(page, 'S2');

  const submit = page.getByRole('link', { name: 'Submit Write ten SQL queries' });
  await expect(submit).toBeVisible();
  for (let i = 0; i < 30 && !(await submit.evaluate((item) => item === document.activeElement)); i += 1) {
    await page.keyboard.press('Tab');
  }
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Link to your work')).toBeFocused();
  await page.keyboard.type(LINK);
  await page.keyboard.press('Enter');
  await expect(page.getByText('Submitted, on time')).toBeVisible();
});

test('mark a submission with the keyboard only', async ({ page }) => {
  await signIn(page, 'Farhana');
  await page.goto(`/teaching/submissions/${ZOYA_CLINIC_SUBMISSION}`);
  const mark = page.getByLabel('Mark', { exact: true });
  await expect(mark).toBeVisible();
  for (let i = 0; i < 30 && !(await mark.evaluate((item) => item === document.activeElement)); i += 1) {
    await page.keyboard.press('Tab');
  }
  await page.keyboard.type('15');
  await page.keyboard.press('Tab');
  await page.keyboard.type('Clear steps');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter'); // Save and open next
  await expect(page.getByText('This is the next submission')).toBeVisible();
});
