# Navigation type

**Choice:** a short top bar with tabs. Below 700 px wide, the tabs move to a bar at the bottom of the screen. There is no side menu.

| Role | Tabs |
| --- | --- |
| Student | My work, Courses |
| Teacher | To mark, and one tab for each of their courses |

## Why it suits these users

- **There are few places to go.** Students have two and teachers in the sample data have three. All of them fit in one row, so nothing needs to be hidden in a menu.
- **Users recognise instead of remembering.** The tabs are always visible. This helps students who visit for a minute at a time, and teachers who are new to the system.
- **The first tab is the most common job.** Students open the site to see what is due. Teachers open it to mark.
- **It works on a phone.** At the bottom of the screen the tabs are close to the thumb, and each one is at least 44 px tall.

## Why not the other types

| Type | Reason |
| --- | --- |
| Side menu | Made for many sections. Here it would take width from the lists to show two or three items |
| Menu behind an icon | Hides the choices and adds a click to every move |
| Home page with large tiles | Adds a screen that does nothing except lead to other screens |

A limit of this choice: a teacher with six or more courses would run out of room in the bar. A list of courses would then be a better choice.

## How users know where they are

| Sign | Where |
| --- | --- |
| Highlighted tab | Every screen after S1. S4 and S5 highlight Courses. S8 highlights its course |
| Page title | Every screen |
| Breadcrumb | S4, S5, S7, S8 |

| Screen | Breadcrumb |
| --- | --- |
| S4 Course page | Courses / Database Systems |
| S5 Assignment | Courses / Database Systems / Write ten SQL queries |
| S7 Class register | To mark / Database Systems |
| S8 Mark submission | To mark / Database Systems / Mark submission |

To mark is the first part for teachers because it is their home screen.

## How users get back

- S4, S5 and S8 have a Back link that names its target, such as "Back to My work".
- On S5 and S8 the Back link returns to the screen the user came from. If the address was opened directly, S5 goes back to its course and S8 goes back to To mark.
- S2, S3, S6 and S7 are tabs, so the other tabs are the way out.
- The browser's Back button, refresh and pasted addresses all work.
- An unknown or forbidden address shows "Page not found" with a button to the user's home screen.

Every control is listed in [navigation-table.md](navigation-table.md).
