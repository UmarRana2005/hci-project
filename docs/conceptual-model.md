# Conceptual model

This is the picture of Takhti that a user should have in mind: *courses contain assignments, each student submits one piece of work for each assignment, and each piece of work gets a mark.*

## Objects and actions

| Object | What the user sees | Student actions | Teacher actions |
| --- | --- | --- | --- |
| Course | Title, teacher, places left, its assignments | Search, enrol, undo enrolment, open | Open its class register |
| Assignment | Title, instructions, due date, total marks | Open, read | Set, see who has submitted |
| Submission | Link, note, submitted time, on time or late | Submit, undo, replace, open own link | Open the student's link |
| Mark | Mark out of the total, comment | Read | Save, change |

How the objects connect:

- One teacher has many courses. One course has many assignments.
- A student enrols in many courses.
- A student has one submission for each assignment. Replacing the link changes that submission and does not add a second one. Undo removes it.
- A submission has no mark until the teacher saves one.

## The states of an assignment for a student

| State | Meaning | What the student can do |
| --- | --- | --- |
| Not submitted | Nothing sent yet. Called Overdue after the due date | Submit |
| Submitted, on time | Sent before the due date passed | Undo, or replace the link |
| Submitted, late | Sent after the due date. Still accepted | Undo, or replace the link |
| Marked | The teacher has saved a mark | Read the mark and comment |

The words are the same on every screen, so "Submit assignment" leads to "Submitted" and "Save mark" leads to "Marked".

## Product or process

In this document a **product** interface is one where the user makes or edits something inside it, such as a word processor. A **process** interface is one that takes the user through steps to get something done, such as booking a ticket.

Takhti is **mainly a process**. The student makes the work somewhere else, in Google Drive or GitHub. In Takhti they find the assignment, submit the link and check the result. The teacher finds a submission, marks it and opens the next one.

This affects the design:

- The home screens, S2 My work and S6 To mark, show what to do next, not a list of everything.
- Each step ends with a clear result, such as Submitted with the time.
- The next step is always close, such as "Save and open next" on S8.

A smaller part of Takhti is for browsing. S3 Courses and S4 Course page let the student look around without a fixed order.

## Metaphor: the school register

A takhti is the wooden slate on which children learn to write. The interface looks like a ruled school register, which students and teachers already know.

| In a paper register | In Takhti |
| --- | --- |
| Dates in the left margin | A date column at the left of every row |
| A ruled line down the page | One vertical line, unbroken down the whole list |
| One line for each entry | One row for each assignment or submission |
| The list of names in a class | The students listed inside a row on S7 Class register |
| Marks written beside each name | The mark or status at the right of the row |

The metaphor has limits, and the design does not force it:

- A paper register cannot be searched and has no Undo. Takhti has both.
- The look comes only from the margin, the line and the rows. There are no pictures of paper or wood.
