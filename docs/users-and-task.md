# Users, main task and usability goals

> **Assumptions to check.** The user profiles and the persona below are not based on interviews or a survey. They are assumptions. TODO(me): check them with real students and correct them before the final report.

## User profiles

| | Student | Teacher |
| --- | --- | --- |
| Age | 18 to 23 | 28 to 60 |
| Computer experience | Medium to high. Uses a phone every day and a laptop for coursework | Mixed. Comfortable with email and documents, less with new systems |
| Task knowledge | Knows what an assignment is and how to share a link. May not know this system | Knows marking very well. May not know this system |
| Frequency of use | Two to five short visits a week, more near a due date | One or two longer visits a week, to mark many submissions in a row |
| Special needs | Some have low vision or dyslexia. Many read English as a second language | Reading glasses are common. Some prefer the keyboard to the mouse |

How this shapes the design:

- Plain words and short sentences, for people who read English as a second language.
- 16 px body text, strong contrast and a typeface made for low vision (Atkinson Hyperlegible).
- Every action works with the keyboard, and every status is a word and not only a colour.
- Students see due work first. Teachers see waiting work first.

## Persona (assumption)

**Zoya Anjum, 20, second-year Computer Science student**

- Takes several courses, each with its own due dates. Travels to campus by bus and often checks due dates on her phone.
- Writes her work on a laptop at home or in the lab, and keeps it in Google Drive or GitHub.
- **Goal:** submit before the deadline and be sure that it was received.
- **Worry:** "Did it go through?" The home internet sometimes drops in the evening, which is when she submits.
- **Needs from Takhti:** what is due next, a quick way to submit, and a clear message that says Submitted, with the time.

## Main task: submit an assignment

This is the most important task because every student repeats it for every assignment, often close to a deadline, and a mistake can cost marks.

### Hierarchical task analysis

**0. Submit an assignment**

1. Get the link to the work
   - 1.1 Open the finished work in Google Drive, GitHub or another site
   - 1.2 Allow anyone with the link to view it
   - 1.3 Copy the link
2. Open Takhti
   - 2.1 Open the site
   - 2.2 Enter email and password
   - 2.3 Choose Sign in. My work (S2) opens
3. Find the assignment
   - 3.1 From My work (Method A)
     - 3.1.1 Look in Overdue and Due in the next 7 days
     - 3.1.2 Choose Submit on its row, or the title to read it first
   - 3.2 Through Courses (Method B)
     - 3.2.1 Choose the Courses tab (S3)
     - 3.2.2 Find the course and choose Open course (S4)
     - 3.2.3 Look in To do and choose Submit on its row, or the title to read it first
4. Check that it is the right one (S5)
   - 4.1 Read the title and instructions
   - 4.2 Read the due date and total marks
5. Submit the link (S5)
   - 5.1 Click in the field Link to your work
   - 5.2 Paste the link
   - 5.3 Write a note to the teacher
   - 5.4 Choose Submit assignment
   - 5.5 Correct the link
   - 5.6 Choose Try again
6. Check the result (S5)
   - 6.1 Read Submitted and the time
   - 6.2 Read On time or Late
   - 6.3 Choose Undo to correct a mistake
   - 6.4 Go back to My work

**Plans** (the order of the steps)

- **Plan 0:** do 1, 2, 3, 4, 5, 6 in order. Skip 2.2 and 2.3 if already signed in. Skip 4 if the student already knows the assignment and chose Submit.
- **Plan 3:** do 3.1. If the assignment is not in the list, because it is due later, do 3.2.
- **Plan 5:** do 5.2, then 5.4. Do 5.1 first only if S5 was opened through the title, because Submit puts the cursor in the field. Do 5.3 before 5.4 only if there is something to say. If the link is not valid, do 5.5 and then 5.4 again. If the connection is lost, do 5.6.
- **Plan 6:** do 6.1 and 6.2, then 6.4. If something is wrong, do 6.3 and then 5 again.

This is the final version. In the first version the student always did 5.1, and after 5.4 also chose Submit in a dialog. There was no Undo.

## Where the task is done

These are also assumptions to check.

| Where and when | Effect on the design |
| --- | --- |
| At home in the evening, on a laptop, close to the 11:59 pm deadline. The student is tired and in a hurry | Due work comes first on S2. Late work is still accepted, so a missed deadline is not a dead end |
| Internet that drops or is slow | S5 keeps the typed text, says the connection was lost and offers Try again |
| In a computer lab on a shared computer | The name is always in the top bar, and Sign out is one menu away |
| On a phone on the bus, mostly to check dates and marks | Tabs move to the bottom of the screen, near the thumb. Controls are at least 44 px tall |
| In class, with interruptions | Takhti asks before unsent text is lost |

## Usability goals

**UG1, speed for a returning student**

| Part | Value |
| --- | --- |
| Who | A student who has used Takhti before, with the link already copied |
| Task | Submit an assignment, starting on S2 My work |
| Measured | Time from the start on S2 until S5 shows Submitted |
| Target | 10 seconds or less |
| How it is checked | Keystroke-Level Model, in the [GOMS evaluation](goms.md). Result: met from My work (7.66 s), not met through Courses (13.96 s) |

**UG2, success for a new student**

| Part | Value |
| --- | --- |
| Who | Five students who have never used Takhti |
| Task | Enrol in a named course, starting on S2 My work |
| Measured | Time, and number of wrong clicks |
| Target | At least 4 of 5 finish within 60 seconds, with no more than one wrong click each |
| How it is checked | Short test with classmates. TODO(me): run the test and record the real results |
