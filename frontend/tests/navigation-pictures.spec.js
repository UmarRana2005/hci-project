// Draws two navigation maps from pictures of the real screens. Run: npm run pictures
import path from 'node:path';
import { COURSE, expect, signIn, table, test, WORK, ZOYA_CLINIC_SUBMISSION } from './helpers.js';

const FOLDER = path.resolve(import.meta.dirname, '../../docs/screenshots/navigation');
test.use({ deviceScaleFactor: 2 });

// Each screen has a place in a grid of 3 columns and 2 rows.
const [WIDTH, HEIGHT] = [480, 300];
const COLUMN = [40, 710, 1380];
const ROW = [150, 600];

const STUDENT = {
  file: 'student-navigation',
  title: 'Takhti navigation for students',
  who: 'Zoya',
  screens: [
    { id: 'S1', at: [0, 0], path: '/sign-in' },
    { id: 'S2', at: [1, 0], path: '/my-work' },
    { id: 'S5', at: [2, 0], path: `/assignments/${WORK.sql}` },
    { id: 'S3', at: [1, 1], path: '/courses' },
    { id: 'S4', at: [2, 1], path: `/courses/${COURSE.database}` },
  ],
  arrows: [
    { from: [520, 300], to: [710, 300], label: ['Sign in'] },
    { from: [1190, 300], to: [1380, 300], label: ['Submit,', 'or the title'] },
    { from: [950, 450], to: [950, 560], label: ['Courses tab, or', 'See all your courses'] },
    { from: [1190, 750], to: [1380, 750], label: ['Open course'] },
    { from: [1620, 560], to: [1620, 450], label: ['Submit, or the', 'assignment title'] },
  ],
  notes: [
    'S5 goes back to the screen the student came from: Back to My work, or Back to the course.',
    'S4 has Back to Courses. S4 and S5 also have a breadcrumb.',
    'Undo on S5 takes the work back until it is marked.',
    'My work and Courses are tabs on every screen after S1.',
    'Sign out is in the account menu and opens S1.',
  ],
};

const TEACHER = {
  file: 'teacher-navigation',
  title: 'Takhti navigation for teachers',
  who: 'Farhana',
  screens: [
    { id: 'S1', at: [0, 0], path: '/sign-in' },
    { id: 'S6', at: [1, 0], path: '/teaching' },
    { id: 'S7', at: [1, 1], path: `/teaching/courses/${COURSE.database}?open=${WORK.clinic}` },
    { id: 'S8', at: [2, 0], path: `/teaching/submissions/${ZOYA_CLINIC_SUBMISSION}` },
  ],
  arrows: [
    { from: [520, 300], to: [710, 300], label: ['Sign in'] },
    { from: [1190, 300], to: [1380, 300], label: ['Mark'] },
    { from: [950, 450], to: [950, 560], label: ['Course tab'] },
    { from: [1190, 750], corner: [1620, 750], to: [1620, 450], label: ['Mark, or', 'Change mark'] },
  ],
  notes: [
    'S8 goes back to the screen the teacher came from: Back to To mark, or Back to the course.',
    'Save and open next stays on S8. After the last submission it opens S6.',
    'To mark and one tab for each course are on every screen after S1.',
    'Sign out is in the account menu and opens S1.',
  ],
};

function arrow({ from, corner, to, label }) {
  const points = [from, corner, to].filter(Boolean);
  const [x1, y1] = from;
  const isLevel = (corner ?? to)[1] === y1;
  const middle = isLevel ? [((corner ? 1380 : to[0]) + x1) / 2, y1 - 14] : [x1 + 16, (y1 + to[1]) / 2 + 6];
  const lines = label.map((text, i) => {
    const y = isLevel ? middle[1] - (label.length - 1 - i) * 22 : middle[1] + (i - (label.length - 1) / 2) * 22;
    return `<text x="${middle[0]}" y="${y}" text-anchor="${isLevel ? 'middle' : 'start'}">${text}</text>`;
  });
  return `<polyline points="${points.map((p) => p.join(',')).join(' ')}" marker-end="url(#head)"/>${lines.join('')}`;
}

for (const map of [STUDENT, TEACHER]) {
  test(map.file, async ({ page }) => {
    const cards = [];
    for (const { id, at, path: address } of map.screens) {
      if (id !== 'S1') await signIn(page, map.who);
      await page.goto(address);
      await expect(page.locator('h1')).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const picture = (await page.screenshot()).toString('base64');
      const { name, route } = table.screens.find((screen) => screen.id === id);
      cards.push(`<figure style="left:${COLUMN[at[0]]}px;top:${ROW[at[1]] - 40}px">
        <figcaption><b>${id} ${name}</b> <span>${route}</span></figcaption>
        <img src="data:image/png;base64,${picture}"></figure>`);
    }

    // The map is drawn on top of the site's own page, so it uses the site's font and colours.
    await page.setViewportSize({ width: 1900, height: 940 });
    await page.evaluate(
      ({ title, cards, arrows, notes, left, W, H }) => {
        document.body.innerHTML = `<style>
          body { background: var(--surface); position: relative; height: 940px }
          .map h1 { position: absolute; left: 40px; top: 32px }
          figure { position: absolute; margin: 0; width: ${W}px }
          figcaption { height: 40px; font-size: 20px; white-space: nowrap }
          figcaption span { color: var(--ink-soft); font-size: 14px }
          figure img { display: block; width: ${W}px; height: ${H}px; border: 2px solid var(--control) }
          .map svg { position: absolute; inset: 0; width: 1900px; height: 940px }
          polyline { fill: none; stroke: var(--blue); stroke-width: 3 }
          text { fill: var(--blue-dark); font: 700 16px var(--font) }
          .notes { position: absolute; left: ${left}px; top: 600px; width: ${W}px }
          .notes li { margin-top: 12px }
        </style><div class="map"><h1>${title}</h1>${cards}
        <svg><defs><marker id="head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#1d4fa3"/></marker></defs>${arrows}</svg>
        <div class="notes"><h2>Ways back</h2><ul>${notes.map((n) => `<li>${n}</li>`).join('')}</ul></div></div>`;
      },
      {
        title: map.title,
        cards: cards.join(''),
        arrows: map.arrows.map(arrow).join(''),
        notes: map.notes,
        left: COLUMN[0],
        W: WIDTH,
        H: HEIGHT,
      },
    );
    await page.screenshot({ path: path.join(FOLDER, `${map.file}.png`) });
  });
}
