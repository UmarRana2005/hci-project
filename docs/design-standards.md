# Design standards and principles

One set of standards is used on all 8 screens. The values are in one file, `frontend/src/tokens.css`, so a change there changes every screen.

## Colours

| Name | Value | Use |
| --- | --- | --- |
| Page | `#F4F7FB` | Page background |
| Surface | `#FFFFFF` | Lists, forms, dialogs |
| Ink | `#16233B` | Main text |
| Ink soft | `#4F5D75` | Secondary text |
| Blue | `#1D4FA3` | Main buttons, links, selected tab, focus ring |
| Blue dark | `#163E82` | Button hover |
| Blue tint | `#E3ECF9` | Selected and hover background |
| Rule | `#B9CBE6` | Register line and dividers. Decoration only |
| Control | `#6B7A93` | Input borders |
| Red on red tint | `#B3261E` on `#FCEBEA` | Errors and overdue only |
| Green on green tint | `#1B6640` on `#E4F4EB` | Submitted and marked |
| Amber on amber tint | `#7A4B00` on `#FFF1D6` | Late, course full |

A status is always a word as well as a colour, such as "Overdue" or "Submitted, late".

## Type

| Item | Standard |
| --- | --- |
| Font | Atkinson Hyperlegible, regular and bold. It was made for readers with low vision |
| Page title | 28 px |
| Section heading | 20 px |
| Body text, buttons and fields | 16 px |
| Dates, hints and details | 14 px |

## Spacing and shape

| Item | Standard |
| --- | --- |
| Spacing | 4, 8, 12, 16, 24, 32 and 48 px |
| Corners | 4 px |
| Content width | 880 px at most, in line with the left edge of the top bar |
| Date column of a register row | 96 px, or 72 px on a phone |
| Shadow | On dialogs and menus only |
| Small screens | Below 700 px the tabs move to the bottom, and the action of a row goes below its title |

## Buttons

| Kind | Look | Use |
| --- | --- | --- |
| Main | Filled blue, bold | One for each screen or panel, such as Submit assignment |
| Other | Blue outline | Actions in register rows, Undo, Replace link, Cancel |
| Quiet | Grey outline | Account menu and demo accounts |

Buttons are at least 44 px tall. The label says what happens: "Save mark", not "OK".

## Input fields

- The label is always visible above the field. No label is hidden in the field as grey text.
- Fields are 44 px tall with a 1 px border.
- A hint sits between the label and the field.
- An error sits directly under the field, in red with an icon and words. The field keeps the typed text and gets the cursor.
- Optional fields say "(optional)".

## Icons

Icons are from lucide-react, and only five are used. Every icon has words beside it.

| Icon | Where | Words beside it |
| --- | --- | --- |
| Arrow left | S4, S5, S8 | Back to ... |
| Arrow down | Account menu, S2 to S8 | Name and role |
| Arrow out of a box | S5, S8 | Opens in a new tab |
| Tick in a circle | Success messages | Such as "Submitted" |
| Exclamation mark in a circle | Error messages | What happened and what to do |

## Measured results

Measured by `frontend/tests/standards.spec.js`, which runs with `npm test`. It opens every screen in Chromium at 1280 x 800 (desktop) and 390 x 844 (phone size). Both sizes gave the same numbers.

**Text contrast.** The goal is 4.5:1 or higher. The test compares every piece of visible text with the colour behind it.

**Keyboard.** The test presses Tab through the whole screen. It checks that every control is reached in reading order, shows a focus ring of 3 px, and is not outside the window or behind the phone tabs.

| Screen | Texts measured | Lowest contrast | Where the lowest is | Controls reached with Tab | Lowest control |
| --- | --- | --- | --- | --- | --- |
| S1 Sign in | 11 | 6.19:1 | Soft text on the page | 7 of 7 | 44 px |
| S2 My work | 51 | 5.67:1 | "Overdue" | 13 of 13 | 44 px |
| S3 Courses | 34 | 6.53:1 | Selected tab | 8 of 8 | 44 px |
| S4 Course page | 45 | 6.10:1 | "Submitted, on time" | 12 of 12 | 44 px |
| S5 Assignment | 27 | 6.19:1 | Last part of the breadcrumb | 10 of 10 | 44 px |
| S6 To mark | 44 | 6.19:1 | Soft text on the page | 10 of 10 | 44 px |
| S7 Class register | 66 | 5.67:1 | "Not submitted, overdue" | 16 of 16 | 44 px |
| S8 Mark submission | 30 | 6.10:1 | "Submitted, on time" | 13 of 13 | 44 px |

"Lowest control" is the height of the smallest tab, button or field. Links inside text are not included.

**Colour pairs.** These also cover the states that are not visible when a screen first opens.

| Pair | Contrast |
| --- | --- |
| Ink on surface | 15.70:1 |
| Ink soft on surface | 6.66:1 |
| Blue on surface | 7.78:1 |
| White on blue (main button) | 7.78:1 |
| Red on red tint (error message) | 5.67:1 |
| Red on surface (error under a field) | 6.54:1 |
| Green on green tint | 6.10:1 |
| Amber on amber tint | 6.64:1 |
| Input border on surface (goal for borders is 3:1) | 4.35:1 |

**Whole tasks without a mouse.** Two tests use only the keyboard: a student signs in and submits an assignment, and a teacher marks a submission and opens the next one. Another test checks that a dialog closes with Escape and gives the focus back to the button that opened it.

**Found and fixed while measuring.** On a phone, the tabs at the bottom covered some controls when the keyboard moved to them, for example Submit assignment on S5. The page now stops above the tabs.

**Not tested.** The site was not tried with a real screen reader, on a real phone, or by people with low vision.

## Design principles on the screens

| Principle | Screen | What to look at |
| --- | --- | --- |
| Feedback | S5 Assignment | After Submit assignment, the panel changes to "Submitted, on time" with the day and time |
| Error recovery | S5 Assignment | Undo stays until the work is marked, and brings back the form with the link in it |
| Error prevention | S5, S7, S8 | Leaving with unsaved text asks "Keep editing" or "Discard" |
| Helpful error messages | S5 Assignment | "This link does not start with http:// or https://. Copy the full link and paste it again." It sits under the field, and the text stays |
| Consistency | S2, S4, S6, S7 | The same register row on four screens: date on the left, title in the middle, one action on the right |
| Low memory load | S8 Mark submission | "out of 20" stands beside the mark field, and the student's link and note are on the same screen |
| Recognition instead of recall | S2 to S8 | All tabs are visible, with no hidden menu for them. The Back link names its target |
| Grouping | S2 My work | Three groups with headings: Overdue, Due in the next 7 days, Recently marked |
| Fitts' law | S2, S4, S6 | Each row has a button 44 px tall in the same place. On a phone the tabs are wide and at the edge of the screen, near the thumb |
| Shortcuts for frequent users | S2, S8 | Submit on a row opens the form with the cursor ready. "Save and open next" goes to the next submission |
| Visible state | S2 to S8 | Highlighted tab, page title, and a breadcrumb on S4, S5, S7 and S8 |
| Metaphor | S7 Class register | A ruled register: dates in the margin, one line for each student, the mark at the right |
