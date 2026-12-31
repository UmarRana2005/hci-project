# Back-end summary

## What the system does

Takhti is a small learning management system. Students join courses, see what work is due, submit a link to their work and read their marks. Teachers set assignments and mark what students submit.

The back end was built for this project. It is not an earlier course project.

| Item | Choice |
| --- | --- |
| Language | Python |
| Framework | FastAPI, with SQLModel to read and write the database |
| Database | SQLite, stored in one file |
| Sign-in | Email and password. Passwords are stored as salted hashes. This is demo-level sign-in, not ready for real use |

## User roles

| Role | Can do | Cannot do |
| --- | --- | --- |
| Student | Enrol in courses, submit work, see their own marks | Open teacher screens or another student's work |
| Teacher | Set assignments and mark work in their own courses | Open another teacher's courses, or submit work |

The back end checks the role and the owner on every request, not only in the interface.

## Functions

| ID | Function | User enters | System returns | What can go wrong | Screens |
| --- | --- | --- | --- | --- | --- |
| F1 | Sign in and out | Email, password | Home screen for that role | Wrong email or password | S1 Sign in |
| F2 | See my work and courses | Nothing | Assignments by due date, enrolled courses | No courses yet, connection lost | S2 My work, S3 Courses, S4 Course page |
| F3 | Enrol in a course | Chooses a course | Course added | Course is full | S3 Courses |
| F4 | Submit an assignment | Link to the work, optional note | Submitted time, on time or late | Link not valid, connection lost | S5 Assignment |
| F5 | See my mark | Nothing | Mark and teacher's comment | Not marked yet | S5 Assignment |
| F6 | Mark a submission | Mark, comment | Saved mark, next submission | Mark outside 0 to total | S6 To mark, S7 Class register, S8 Mark submission |
| F7 | Set an assignment | Title, instructions, due date, total marks | New assignment in the course | Missing title, due date in the past | S7 Class register |

Sign out (part of F1) is in the account menu on every screen after S1.

## Rules

- Students submit a link, not a file. The link must start with `http://` or `https://`. The browser and the back end both check this.
- Work is due at 11:59 pm on the due date.
- Late work is accepted and labelled "Late".
- A student can undo or replace a submission until the teacher marks it. The first version of the interface shows only Replace link.
- Replacing a submission gives it a new submitted time, so work replaced after the due date becomes late.
- A teacher can change a mark after saving it.
