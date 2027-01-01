Build my university HCI project in this repository. It is a small learning management system called **Takhti**, for students, teachers and courses. This is a human-computer interaction course, so interface design and navigation matter most. Keep the back end simple.

- Repository: https://github.com/UmarRana2005/hci-project.git
- Requirements: the brief is a PDF in this folder, called `HCI Project.pdf` or similar. Read all of it first. If you can't find it, stop and ask me. If this prompt and the brief disagree, follow the brief and tell me.
- I work alone and chose Option B, front-end code.

First check that the current folder is a copy of that repository (`git remote -v`). If it isn't, tell me and offer to clone it. Don't start building in the wrong folder.

## Before you change anything

Look at what is already in this folder and its git history, and tell me in two or three lines. If it holds existing code, don't delete or overwrite it. Ask me where this project should go. Commit in small steps with clear messages. Ask before you push.

## How we work

Work in three phases. At the end of Phase 1 and Phase 2, stop, tell me what to look at, and wait until I reply "continue".

Keep the language in the app, the code comments and the documents plain. I have to explain this project to my instructor, so prefer simple code over clever code.

## Technology

- Back end: Python, FastAPI, SQLModel, a SQLite file. Put it in `backend/`.
- Front end: React with Vite, JavaScript, React Router. Put it in `frontend/`.
- Styling: plain CSS with custom properties in one `tokens.css` file. No UI kit, no Tailwind, no component library, no template.
- Icons: lucide-react only, and only where an icon helps. Every icon has a text label beside it.
- Font: Atkinson Hyperlegible, installed with `@fontsource/atkinson-hyperlegible`.
- Tests: pytest for the back end, Playwright for navigation and screenshots.

## Back-end functions

Every screen must serve at least one of these, and no screen may show a feature that isn't here.

| ID | Function | User enters | System returns | What can go wrong |
| --- | --- | --- | --- | --- |
| F1 | Sign in and out | Email, password | Home screen for that role | Wrong email or password |
| F2 | See my work and courses | Nothing | Assignments by due date, enrolled courses | No courses yet, connection lost |
| F3 | Enrol in a course | Chooses a course | Course added | Course is full |
| F4 | Submit an assignment | Link to the work, optional note | Submitted time, on time or late | Link not valid, connection lost |
| F5 | See my mark | Nothing | Mark and teacher's comment | Not marked yet |
| F6 | Mark a submission | Mark, comment | Saved mark, next submission | Mark outside 0 to total |
| F7 | Set an assignment | Title, instructions, due date, total marks | New assignment in the course | Missing title, due date in the past |

Rules:

- Students submit a link (Google Drive, GitHub and so on). There are no file uploads. Accept only `http://` and `https://` addresses, and check this in both the browser and the API.
- Late work is accepted and labelled "Late". It never becomes a dead end.
- A student can undo or replace a submission until the teacher marks it.
- The API checks the role and ownership on every request. A student can't open teacher data or another student's work, and a teacher sees only their own courses.
- Store passwords as salted hashes using Python's standard library. This is demo-level sign-in, and the README should say so.

Sample data:

- 2 teachers with 2 courses each, 8 students, and 12 or more assignments. Use believable invented names, course titles and instructions. No "Lorem ipsum", and no names of real people.
- Set every due date relative to the day the data is loaded, so there is always overdue work, work due within 7 days and work due later.
- Include one new student with no courses, one course that is full, one teacher with nothing left to mark, and marked, unmarked and late submissions. These let me show the empty and error states.
- One command resets the sample data.

## Screens

Use these IDs and names exactly, everywhere: code, documents, wireframes, site map, flow and tests.

| ID | Name | Route | Functions |
| --- | --- | --- | --- |
| S1 | Sign in | `/sign-in` | F1 |
| S2 | My work | `/my-work` | F2 |
| S3 | Courses | `/courses` | F2, F3 |
| S4 | Course page | `/courses/:courseId` | F2 |
| S5 | Assignment | `/assignments/:assignmentId` | F4, F5 |
| S6 | To mark | `/teaching` | F6 |
| S7 | Class register | `/teaching/courses/:courseId` | F6, F7 |
| S8 | Mark submission | `/teaching/submissions/:submissionId` | F6 |

What each screen holds:

- **S1 Sign in.** Email and password. Below them, "Demo accounts" with buttons that fill in a student, a new student and each teacher. A wrong password keeps the email and explains what to do.
- **S2 My work.** Three groups in this order: Overdue, Due in the next 7 days, Recently marked. Work due later is not shown here, so end with a "See all your courses" link to S3. A student with no courses sees one sentence and a button to S3.
- **S3 Courses.** "Your courses" first, then "Open for enrolment" with a search box. Enrolling happens in place: the button changes to "Open course" and an Undo appears. A full course says "Full" and explains why it can't be chosen.
- **S4 Course page.** Course title, teacher, and assignments grouped as To do, Submitted and Marked.
- **S5 Assignment.** Instructions, due date and total marks, then one panel that changes with the state: not submitted, submitted on time, submitted late, or marked with the comment.
- **S6 To mark.** Submissions waiting, oldest first. When nothing is waiting, say so and link to the teacher's courses.
- **S7 Class register.** Each assignment with counts such as "5 of 8 submitted, 2 to mark". It opens in place to show every student, including those who haven't submitted. "Set an assignment" opens a dialog.
- **S8 Mark submission.** The student's link (opens in a new tab and says so), a mark field showing "out of 20", and a comment. Buttons: "Save mark" and "Save and open next". After the last one, return to S6.

## Navigation

- A top bar on every screen after S1. Students see two tabs: My work, Courses. Teachers see To mark and one tab for each of their courses. No side menu.
- Below 700 px wide, the tabs move to a bar at the bottom of the screen.
- An account menu shows the name and role, and has Sign out, which goes to S1.
- Always show the location in three ways: highlighted tab, page title, and a breadcrumb on S4, S5, S7 and S8. S5 highlights Courses. S8 highlights its course.
- S4, S5 and S8 have a Back link that names its target, such as "Back to My work". On S5 and S8 it returns to where the user came from. If the page was opened directly, S5 goes back to its course and S8 to To mark.
- The browser's own Back button, refresh and pasted addresses must all work.
- Signed-out users go to S1, then return to the page they wanted. Opening an unknown or forbidden address shows a "Page not found" message with a button to the user's home screen.
- If someone leaves S8 or the "Set an assignment" dialog with unsaved text, ask first: "Keep editing" or "Discard". On S5, do the same for an unsent link or note.

Keep every navigation row in `docs/navigation-table.json` with: screen ID, control label, type (button, link, menu item, tab), target screen, condition, way back. Generate `docs/navigation-table.md` from it. Use the JSON in the Playwright test, so the table and the app can't disagree.

## Visual style

The idea is a ruled school register. A takhti is the wooden slate children learn to write on. The feel is calm, exact and easy to scan.

**The register row** is the main element. Use it on S2, S4, S6 and S7. Each row has a left margin column, 96 px wide, that holds the date ("Thu 14 Jan" with "in 3 days" beneath). One thin vertical blue line separates the margin from the content and runs unbroken down the whole list. The title and course sit to the right of the line, and the row's one action sits at the far right. On a phone the margin narrows to 72 px and the action goes below the title.

Colours:

| Token | Value | Use |
| --- | --- | --- |
| `--page` | `#F4F7FB` | Page background |
| `--surface` | `#FFFFFF` | Lists, forms, dialogs |
| `--ink` | `#16233B` | Main text |
| `--ink-soft` | `#4F5D75` | Secondary text |
| `--blue` | `#1D4FA3` | Main buttons, links, selected tab, focus ring |
| `--blue-dark` | `#163E82` | Button hover |
| `--blue-tint` | `#E3ECF9` | Selected and hover background |
| `--rule` | `#B9CBE6` | The register line and dividers, decoration only |
| `--control` | `#6B7A93` | Input borders |
| `--red` on `--red-tint` | `#B3261E` on `#FCEBEA` | Errors and overdue only |
| `--green` on `--green-tint` | `#1B6640` on `#E4F4EB` | Submitted and marked |
| `--amber` on `--amber-tint` | `#7A4B00` on `#FFF1D6` | Late, course full |

- Type sizes: 14, 16, 20 and 28 px. Body text is 16 px. Regular and bold only.
- Spacing: 4, 8, 12, 16, 24, 32 and 48 px only.
- Corners: 4 px everywhere. No shadows except on dialogs and menus. No gradients.
- Controls are at least 44 px tall. One filled main button per screen or panel. Actions inside register rows use an outlined button.
- Content is at most 880 px wide and aligned to the left edge of the top bar's content.
- Status always has a word, never colour alone.
- Text contrast is at least 4.5:1, and focus is always visible.
- Everything works with the keyboard. Every field has a visible label, dialogs keep and return focus, and changes are announced to screen readers. Respect reduced motion.

Avoid the usual generated dashboard: no number tiles, no charts, no grid of course cards with stock pictures, no welcome banner, no emoji, no side menu, no decorative icons.

Wording: buttons say what happens ("Submit assignment", "Save mark"). Use the same word throughout, so "Submit" leads to "Submitted". Error messages say what happened and what to do next. Use sentence case.

## Required states

| State | Where |
| --- | --- |
| Empty | S2 no courses, S2 nothing due, S3 no search results, S4 no assignments, S6 nothing to mark, S7 no assignments |
| Loading | S2 to S8: grey rows in the shape of the real layout, shown only if loading takes longer than 200 ms |
| Error | S1 wrong details, S3 course full, S5 invalid link, S5 connection lost, S7 bad due date, S8 mark out of range, any screen that can't load |

When something fails, keep what the user typed and offer "Try again". Add development-only URL switches, `?demo=slow` and `?demo=offline`, so I can show and photograph these states.

## Main task: submit an assignment

The user flow is: S2, is the assignment in the list? If no, go S3, S4, S5. If yes, go to S5. Paste the link and submit. Is the link valid? If no, show a message under the field, keep the text and stay on S5. Was it saved? If no, say the connection was lost, keep the text and offer Try again. If yes, S5 shows Submitted with the time, on time or late, and a way back to My work.

There are two real routes to this task:

- **Method A:** from My work (S2 to S5).
- **Method B:** through Courses (S2, S3, S4, S5).

Usability goals:

- **UG1:** a student who has used the system before, with the link already copied, submits an assignment from S2 in 10 seconds or less.
- **UG2:** at least 4 of 5 first-time students enrol in a named course from S2 within 60 seconds, with no more than one wrong click.

## Phase 1: design documents, no app code

Create these in `docs/`:

1. `backend-summary.md`: what the system does, language, database, roles and F1 to F7. State that the back end was built for this project.
2. `users-and-task.md`: student and teacher profiles (age, computer experience, task knowledge, frequency of use, special needs), one student persona, a hierarchical task analysis of the main task with steps and sub-steps, where the task is done and how that affects the design, and UG1 and UG2. Label the profiles and persona as assumptions that I need to check with real students.
3. `conceptual-model.md`: the objects the user sees (course, assignment, submission, mark), the actions on each, whether the interface is mainly a product or a process and why, and the school register metaphor.
4. `navigation-table.json` and `navigation-table.md`, plus `navigation-type.md` explaining why a short top bar suits these users.
5. `design/site-map.svg` and `design/user-flow.svg`.
6. `design/wireframes/S1.svg` to `S8.svg`: position, grouping and order only. Grey lines and boxes with real labels, no colours, no images. Show where the register row sits. These wireframes describe the first version from Phase 2.
7. `design/FIGMA-STEPS.md`: short steps for me to bring these SVG files into Figma or Canva, arrange them on named pages, correct them and set a view link. The brief requires that file even for Option B, and I will make it myself.

SVG rules: real `<text>` elements, simple shapes, one named group per part, no embedded HTML or CSS classes, so the files stay editable after import. Also export each as PNG and look at every PNG to check that no text is cut off or overlapping.

**Stop here.** Remind me to build the Figma or Canva file now, and wait.

## Phase 2: back end and first version

1. Build the back end, sample data and tests for F1 to F7, including the failure cases and the role checks.
2. Build S1 to S8 against the real API, following the wireframes and the style above.
3. The first version of submitting works like this on purpose, so there is a real "before" to evaluate:
   - Rows on S2 and S4 open S5 through the assignment title. There is no Submit button on the row.
   - On S5 the student clicks into the link field, pastes, and clicks Submit assignment.
   - A dialog asks "Submit this assignment?" with Submit and Cancel. There is no Undo yet, only Replace link.
4. Write one README with exact setup and run steps for Windows, macOS and Linux, the demo accounts, and the reset command. Follow it yourself from a clean copy to check that it works.
5. Save screenshots of all 8 screens at 1280 px wide in `docs/screenshots/before/`. Also capture the S5 dialog, and S2 and S5 at 390 px wide.
6. Look at every screenshot. Fix anything crowded, misaligned, cut off or generic before you show me.
7. Commit and tag this version `v1-before`.

**Stop here.** Give me the run steps and a short list of what to click as a student and as a teacher. Wait for my comments.

## Phase 3: GOMS, improvement and report notes

1. Write `docs/goms.md` with all seven steps from the brief: goals, operators, methods, selection rules, times, result, improvement. Use only the brief's times: K 0.28, P 1.10, B 0.20, H 0.40, M 1.35. Use R = 0.50 and label it as my estimate.
2. Show every step of Method A and Method B in its own table with operator and time. Start on S2 with the link copied and the hand on the mouse. Pasting is two key presses. Follow what the built screens really require.
3. Improve the design:
   - Save at once instead of asking for confirmation, then show Submitted with an Undo button that stays until the work is marked. Undo brings back the form with the link still in it.
   - Add a Submit button to each To do, Overdue and Due soon row on S2 and S4. It opens S5 with the cursor in the link field. Opening S5 through the title still starts at the top of the page.
4. Calculate both methods again. My plan predicts the totals below. If yours differ, trust the real steps on screen, and tell me which step is different.

   | | Before | After |
   | --- | --- | --- |
   | Method A | 11.61 s | 7.66 s |
   | Method B | 17.91 s | 13.96 s |

5. State which method is faster and by how much, and compare each one with UG1. Say plainly if a method misses the goal. Note that KLM assumes an expert who makes no errors.
6. Save the new screenshots in `docs/screenshots/after/`, plus every state from the Required states table in `docs/screenshots/states/`. Update the navigation table, and list for me any wireframe or flow that no longer matches, so I can update Figma or Canva.
7. Run a Playwright test that walks through every row of the navigation table, both methods of the main task, both error paths and the way back from every screen.
8. Check text contrast and keyboard use on all 8 screens, and record the measured results in `docs/design-standards.md`. In the same file list the colours, type, spacing, buttons, fields and icons, and at least six design principles, each with the screen ID and what to look at.
9. Write `docs/report-notes.md` with the brief's 11 report sections in order. For each final screen give its purpose, the functions it serves and one course concept that supports its layout. Write `TODO(me)` for my name, roll number, section, links and real UG2 results. Never invent test results, interviews or participants.
10. In section 11, list every AI tool, library, font and icon set used, including Claude and Claude Code, and what each was used for.
11. Commit and tag this version `v2-final`.

## Finished means

- Both test suites pass, and you have shown me the output.
- All 8 screens work for the right role, with no dead ends and no links that do nothing.
- Screen IDs and names match in the code, navigation table, site map, flow, wireframes and report notes.
- A fresh copy runs by following only the README.
- You have told me honestly what is not done, and what I still have to do myself: Figma or Canva file, UG2 test with classmates, final report PDF, and sharing the links.

Start with "Before you change anything", then Phase 1.
