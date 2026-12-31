# Takhti

Takhti is a small learning management system. Students see their work, submit a link to it and read their marks. Teachers set assignments and mark them.

It is a project for CS 301 Intro to HCI (Fall 2026), University of Engineering and Technology, Lahore, by Muhammad Umar, 2024-CS-77, section B. The back end was built for this project.

## What you need

- Python 3.11 or newer
- Node.js 22.12 or newer

Tested on Windows 11 with Python 3.14 and Node.js 22.16. Check with `python --version` and `node --version`. On macOS and Linux the command may be `python3`.

## Set up (once)

Open a terminal in the project folder.

**Windows (PowerShell)**

```powershell
cd backend
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
cd ..\frontend
npm install
cd ..
```

**macOS and Linux**

```bash
cd backend
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
cd ../frontend
npm install
cd ..
```

## Run

You need two terminals, both open in the project folder. Keep both open.

**Terminal 1, the back end**

```powershell
# Windows
cd backend
.venv\Scripts\python -m uvicorn app.main:app
```

```bash
# macOS and Linux
cd backend
.venv/bin/python -m uvicorn app.main:app
```

The first start creates the file `backend/takhti.db` with sample data.

**Terminal 2, the site** (the same on every system)

```bash
cd frontend
npm run dev
```

Open **http://localhost:5173**. Press Ctrl and C in a terminal to stop it.

## Demo accounts

The password is `takhti123` for everyone. The Sign in screen has a button for each of the first four.

| Name | Email | What it shows |
| --- | --- | --- |
| Zoya Anjum, student | zoya.anjum@takhti.example | Overdue, due, submitted and marked work |
| Taha Javed, new student | taha.javed@takhti.example | No courses yet |
| Farhana Siddiqui, teacher | farhana.siddiqui@takhti.example | Work waiting to be marked, one of it late |
| Waqas Mirza, teacher | waqas.mirza@takhti.example | Nothing left to mark, and a full course with no assignments |
| Danish Latif, student | danish.latif@takhti.example | Courses, but nothing due in the next 7 days |

## Reset the sample data

Due dates are counted from the day the data is loaded. Reset it before a demo, so that the dates are fresh. This deletes everything that was added.

```powershell
# Windows
cd backend
.venv\Scripts\python -m app.sample_data
```

```bash
# macOS and Linux
cd backend
.venv/bin/python -m app.sample_data
```

Then refresh the site and sign in again.

## Show the loading and error states

These switches work only with `npm run dev`. Add one to the end of any address.

| Switch | Effect | Example |
| --- | --- | --- |
| `?demo=slow` | Every request takes 2.5 seconds | `/my-work?demo=slow` |
| `?demo=offline` | Pages cannot load | `/courses?demo=offline` |
| `?demo=offline-save` | Pages load. The first save fails, and Try again works | `/assignments/3?demo=offline-save` |

## Tests

```powershell
# Back end, Windows
cd backend
.venv\Scripts\python -m pytest
```

```bash
# Back end, macOS and Linux
cd backend
.venv/bin/python -m pytest
```

```bash
# Navigation, in a real browser (the same on every system)
cd frontend
npx playwright install chromium   # once
npm test
```

The browser tests start their own servers and use their own data. They walk through every row of `docs/navigation-table.json`, do the main task in both ways, and measure text contrast and keyboard use on every screen.

`npm run pictures` takes the pictures in `docs/screenshots/after/`, `states/` and `navigation/` again. The pictures in `before/` show the first version, which has the git tag `v1-before`.

## Documents

| File | What it holds |
| --- | --- |
| `docs/report-notes.md` | Notes for all 11 sections of the report. Start here |
| `docs/backend-summary.md` | Functions F1 to F7, roles and rules |
| `docs/users-and-task.md` | User profiles, persona, task analysis, usability goals |
| `docs/conceptual-model.md` | Objects, actions and the register metaphor |
| `docs/navigation-type.md`, `docs/navigation-table.md` | Why a top bar, and every control in the site |
| `docs/goms.md` | GOMS evaluation, before and after |
| `docs/design-standards.md` | Colours, type, spacing, measured results, design principles |
| `docs/design/` | Site map, user flow and wireframes. `final/` holds the ones that changed |

## Folders

| Folder | Contents |
| --- | --- |
| `backend/app` | The API, database tables and sample data |
| `backend/tests` | Back-end tests |
| `frontend/src/screens` | The eight screens, S1 to S8 |
| `frontend/src/components` | Parts used on several screens |
| `frontend/src/tokens.css` | All colours, type sizes and spacing |
| `frontend/tests` | Browser tests and screenshots |
| `docs` | Design documents, wireframes and screenshots |

## Security

Sign-in is demo level. Passwords are stored as salted hashes, and every request checks the user's role and ownership. There is no HTTPS, no limit on wrong passwords and no password reset. Do not use it for real student data.

## If something does not work

- **"The connection was lost" on every page:** the back end is not running. Look at terminal 1.
- **Port 8000 or 5173 is in use:** another program, or another copy of Takhti, is using it. Stop that program first.
