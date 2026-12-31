# Report notes

Notes for the final report, in the order that the brief asks for. `TODO(me)` marks what only I can fill in. Paths start at the project folder.

## 1. Title page

| Item | Value |
| --- | --- |
| Project title | Takhti, a small learning management system |
| Name | Muhammad Umar |
| Roll number | 2024-CS-77 |
| Section | B |
| Course | CS 301 Intro to HCI, BS CS Fall 2026 |
| Instructor | Aliya Farooq |
| University | University of Engineering and Technology, Lahore |
| Chosen option | Option B, front-end code |
| Tool | React, with a Python back end |
| File name | `2024-CS-77_HCI_Project.pdf` |

## 2. Back-end summary and function list

Source: `docs/backend-summary.md`

- Takhti lets students find, submit and follow their assignments, and lets teachers set and mark them.
- Python with FastAPI and SQLModel. The database is SQLite.
- Two roles: student and teacher.
- The back end was built for this project. The brief speaks of a back end from an earlier course. TODO(me): ask the instructor whether this is accepted.

| ID | Function | Screens |
| --- | --- | --- |
| F1 | Sign in and out | S1 Sign in. Sign out is in the account menu of S2 to S8 |
| F2 | See my work and courses | S2 My work, S3 Courses, S4 Course page |
| F3 | Enrol in a course | S3 Courses |
| F4 | Submit an assignment | S5 Assignment |
| F5 | See my mark | S5 Assignment |
| F6 | Mark a submission | S6 To mark, S7 Class register, S8 Mark submission |
| F7 | Set an assignment | S7 Class register |

The full table with inputs, results and errors is in the source file. The brief asks one student for at least 4 functions. This project covers 7.

## 3. Users, main task and usability goals

Source: `docs/users-and-task.md`

- User profiles for students and teachers, and one persona, Zoya Anjum. These are assumptions. TODO(me): check them with real students and correct them.
- Main task: submit an assignment, with the hierarchical task analysis and its plans.
- Where the task is done, and what that changed in the design.

| Goal | Who and what | Target | Result |
| --- | --- | --- | --- |
| UG1 | A returning student, link already copied, submits an assignment from S2 | 10 seconds or less | Predicted with KLM. From My work: 7.66 s, met. Through Courses: 13.96 s, not met |
| UG2 | Five first-time students enrol in a named course from S2 | At least 4 of 5 within 60 seconds, with no more than one wrong click | TODO(me): run the test and write the real results |

**Sheet for the UG2 test.** Reset the sample data before each person and sign in as Zoya Anjum. Say only: "Enrol in the course Web Programming." Start the clock on S2 My work. Stop when the button says Open course. Do not help.

| Person | Time (s) | Wrong clicks | Finished | What they said or did |
| --- | --- | --- | --- | --- |
| 1 | TODO(me) | TODO(me) | TODO(me) | TODO(me) |
| 2 | TODO(me) | TODO(me) | TODO(me) | TODO(me) |
| 3 | TODO(me) | TODO(me) | TODO(me) | TODO(me) |
| 4 | TODO(me) | TODO(me) | TODO(me) | TODO(me) |
| 5 | TODO(me) | TODO(me) | TODO(me) | TODO(me) |

## 4. Conceptual model

Source: `docs/conceptual-model.md`

- Objects: course, assignment, submission, mark. The source has the actions on each one.
- Mainly a process: find the assignment, submit the link, check the result.
- Metaphor: the ruled school register. A takhti is the wooden slate on which children learn to write.

## 5. Navigational design

| Part | Where |
| --- | --- |
| Site map | `docs/design/final/site-map.png` |
| User flow, with two error paths | `docs/design/final/user-flow.png` |
| Navigation table, 68 rows | `docs/navigation-table.md` |
| Navigation type and reasons | `docs/navigation-type.md` |
| Maps made from the real screens | `docs/screenshots/navigation/student-navigation.png`, `docs/screenshots/navigation/teacher-navigation.png` |

Every row of the navigation table is tested in the running site. Another test looks at each screen when it opens and checks that every control on it is in the table.

## 6. Wireframes

`docs/design/wireframes/S1.png` to `S8.png` show the first version. Three screens changed after the GOMS evaluation. Their final wireframes are in `docs/design/final/wireframes/`: `S2.png`, `S4.png` and `S5.png`.

For the final design use S1, S3, S6, S7 and S8 from the first folder, and S2, S4 and S5 from the second.

## 7. Final screens

All pictures are in `docs/screenshots/after/`. States are in `docs/screenshots/states/`.

### S1 Sign in

- Picture: `S1-sign-in.png`
- Purpose: let the right person in and open the home screen for that role.
- Functions: F1
- Course concept: **error recovery**. A wrong password keeps the email and says what to do next.
- States: `error-S1-wrong-details.png`

### S2 My work

- Picture: `S2-my-work.png`, `S2-my-work-phone.png`
- Purpose: show a student what to do next.
- Functions: F2
- Course concept: **grouping**. Three groups in order of urgency: Overdue, Due in the next 7 days, Recently marked.
- States: `empty-S2-no-courses.png`, `empty-S2-nothing-due.png`, `loading-S2.png`, `error-S2-cannot-load.png`

### S3 Courses

- Picture: `S3-courses.png`
- Purpose: open a course, or enrol in a new one.
- Functions: F2, F3
- Course concept: **feedback**. After enrolling, the button changes in place to Open course, and Undo appears beside it.
- States: `empty-S3-no-search-results.png`, `error-S3-course-full.png`, `loading-S3.png`

### S4 Course page

- Picture: `S4-course-page.png`
- Purpose: show all the assignments of one course, including work due later.
- Functions: F2
- Course concept: **consistency**. It uses the same register row as S2, so there is nothing new to learn.
- States: `empty-S4-no-assignments.png`, `loading-S4.png`

### S5 Assignment

- Picture: `S5-assignment.png`, `S5-assignment-cursor-in-link.png`, `S5-assignment-submitted.png`, `S5-assignment-phone.png`
- Purpose: read an assignment, submit a link to the work, and read the mark.
- Functions: F4, F5
- Course concept: **feedback and easy reversal**. Submitting shows the result at once, and Undo stays until the work is marked.
- States: `error-S5-invalid-link.png`, `error-S5-connection-lost.png`, `late-S5-submitted-late.png`, `marked-S5-mark-and-comment.png`, `loading-S5.png`

### S6 To mark

- Picture: `S6-to-mark.png`
- Purpose: show a teacher which submissions are waiting, oldest first.
- Functions: F6
- Course concept: **Fitts' law**. Every row has one large button, Mark, always in the same place.
- States: `empty-S6-nothing-to-mark.png`, `loading-S6.png`

### S7 Class register

- Picture: `S7-class-register.png`
- Purpose: show who has submitted each assignment, and set a new one.
- Functions: F6, F7
- Course concept: **metaphor**. It looks like a ruled class register: dates in the margin, one line for each student.
- States: `empty-S7-no-assignments.png`, `error-S7-bad-due-date.png`, `loading-S7.png`

### S8 Mark submission

- Picture: `S8-mark-submission.png`
- Purpose: open a student's work, mark it and go to the next one.
- Functions: F6
- Course concept: **low memory load**. The link, the student's note and "out of 20" are on the same screen as the mark field.
- States: `error-S8-mark-out-of-range.png`, `loading-S8.png`

"Page not found" is a message and not a screen: `error-page-not-found.png`.

## 8. Design standards and principles

Source: `docs/design-standards.md`

- Colours, type, spacing, buttons, fields and icons, all from one file.
- Measured on all 8 screens: the lowest text contrast is 5.67:1, and the goal is 4.5:1. Every control can be reached with the keyboard.
- Twelve principles, each with a screen ID and what to look at. The brief asks for at least six.

## 9. GOMS evaluation

Source: `docs/goms.md`, with all seven steps.

| | First version | Final version |
| --- | --- | --- |
| Method A, from My work | 11.61 s | 7.66 s |
| Method B, through Courses | 17.91 s | 13.96 s |

- Method A is faster by 6.30 s.
- Improvement: no confirmation dialog but Undo, and a Submit button on each row. It saves 3.95 s in both methods.
- UG1 (10 s) is met by Method A. It is still missed by Method B, by 3.96 s.
- Before pictures: `docs/screenshots/before/S2-my-work.png`, `S5-assignment.png` and `S5-assignment-dialog.png`.
- After pictures: `docs/screenshots/after/S2-my-work.png`, `S5-assignment-cursor-in-link.png` and `S5-assignment-submitted.png`.

## 10. Links

| Item | Link |
| --- | --- |
| Design file, Figma or Canva | TODO(me): the brief asks for this file for Option B too. Make it with `docs/design/FIGMA-STEPS.md`, or ask the instructor whether the drawings in the repository are enough |
| Code | https://github.com/UmarRana2005/hci-project.git TODO(me): push the code, make sure the instructor can open the page, and test the link in a private window |
| Steps to run it | `README.md` in the repository |

## 11. Work done, sources and AI tools

**Work done.** I worked alone. TODO(me): describe in my own words what I decided, checked and changed.

**AI tools**

| Tool | Used for |
| --- | --- |
| Claude (model Claude Opus 5.6) in Claude Code | Wrote the front-end and back-end code, the sample data, the tests, the design documents, the GOMS calculation and these notes. Drew the site map, user flow and wireframes, and took the screenshots. It worked from my written requirements for the functions, screens, navigation, style and GOMS plan |
| Others | TODO(me): add any other AI tool I used, for example to write the requirements |

**Libraries**

| Library | Version | Used for |
| --- | --- | --- |
| React, React DOM | 19.3.1 | Building the screens |
| React Router | 7.18.8 | Addresses, links and the Back button |
| Vite, with its React plugin | 8.4.6 | Running and building the front end |
| FastAPI | 0.170.8 | The back end |
| SQLModel | 0.0.67 | Reading and writing the database |
| Uvicorn | 0.58.0 | Running the back end |
| pytest, httpx | 9.2.0, 0.29.0 | Back-end tests |
| Playwright | 1.66.1 | Browser tests and screenshots |

**Fonts and icons**

| Item | Used for |
| --- | --- |
| Atkinson Hyperlegible, from `@fontsource/atkinson-hyperlegible` 6.0.1 | All text in the site |
| Inter | Text in the site map, user flow and wireframes |
| lucide-react 1.98.0 | Five icons in the site |

No template, UI kit or component library was used. All names of people and courses in the sample data are invented.

**Sources**

- The project brief, CS 301 Intro to HCI, Fall 2026. The operator times K, P, B, H and M come from it. R is my own estimate.
- TODO(me): add the course slides or the book used for the design principles.
