"""Sample data. Reset it from the backend folder:  python -m app.sample_data

Every date is counted from today, so there is always overdue work, work due
within 7 days and work due later. All people are invented.
"""

from datetime import date, datetime, time, timedelta

from sqlmodel import Session, SQLModel

from app.database import engine
from app.models import Assignment, Course, Enrolment, Submission, User
from app.security import hash_password

DEMO_PASSWORD = "takhti123"

TEACHERS = ["Farhana Siddiqui", "Waqas Mirza"]
STUDENTS = [
    "Zoya Anjum", "Hamdan Rafiq", "Areesha Kamal", "Danish Latif",
    "Mahnoor Iqbal", "Saad Mehmood", "Rameen Butt",
    "Taha Javed",  # new student with no courses
]

# title, teacher, places, students, description
COURSES = [
    ("Database Systems", "Farhana Siddiqui", 10,
     ["Zoya", "Hamdan", "Areesha", "Danish", "Mahnoor", "Saad", "Rameen"],
     "Design tables, write queries and keep data safe."),
    ("Web Programming", "Farhana Siddiqui", 8,
     ["Hamdan", "Areesha", "Mahnoor", "Saad", "Rameen"],
     "Build pages that work on any screen, from forms to live data."),
    ("Technical Writing", "Waqas Mirza", 8,
     ["Zoya", "Hamdan", "Areesha", "Mahnoor", "Rameen"],
     "Write reports, instructions and emails that people understand."),
    ("Discrete Mathematics", "Waqas Mirza", 5,  # this course is full
     ["Hamdan", "Areesha", "Danish", "Mahnoor", "Saad"],
     "Logic, counting and graphs for computer science."),
]

# course, title, due in how many days, total marks, instructions
ASSIGNMENTS = [
    ("Database Systems", "Draw an ER diagram for a library", -6, 20,
     "A small library lends books to members. Draw an ER diagram with at least five entities. "
     "Show the keys and the type of every relationship. Below the diagram, write two sentences "
     "about one choice you were unsure of."),
    ("Database Systems", "Normalise the clinic tables", -1, 20,
     "The clinic handout has one large table of patients, doctors and visits. Bring it to third "
     "normal form. Show the tables after each step and say which problem the step removes."),
    ("Database Systems", "Write ten SQL queries", 3, 20,
     "Use the sample bookshop database from week 5. Write one query for each of the ten questions "
     "in the handout. Put each question above its query as a comment, and save all ten in one file. "
     "Share the file so that anyone with the link can view it."),
    ("Database Systems", "Explain a transaction failure", 14, 10,
     "Two people book the last seat on a bus at the same moment. Explain on one page what can go "
     "wrong without transactions, and how a transaction prevents it."),
    ("Web Programming", "Build a contact form", -3, 15,
     "Build a contact form with name, email and message. Check the email before sending, and show "
     "errors beside the field they belong to. Submit a link to your repository."),
    ("Web Programming", "Style a timetable page", 2, 20,
     "Style the plain timetable page from the lab. It must be easy to read on a phone and on a "
     "laptop. Use your own CSS, without a framework."),
    ("Web Programming", "Fetch and show weather data", 16, 25,
     "Load the weather file from the course page and show the next five days. Show a message while "
     "it loads, and another one if it fails."),
    ("Technical Writing", "Write a lab report summary", -8, 10,
     "Choose one of your lab reports from this term. Write a summary of no more than 150 words for "
     "someone who has not read it."),
    ("Technical Writing", "Edit a confusing notice", -3, 10,
     "Rewrite the hostel notice from the handout so that a new student understands it the first "
     "time. Submit both versions side by side, with three notes about what you changed."),
    ("Technical Writing", "Describe a process in steps", 6, 15,
     "Pick a task you know well, such as registering for an exam. Write numbered steps that a "
     "beginner can follow without help. Ask one person to try them, and add what you learned."),
    ("Discrete Mathematics", "Truth tables and proofs", -10, 20,
     "Answer questions 1 to 8 from chapter 1. Show the full truth table for each statement. Write "
     "a short proof for questions 7 and 8."),
    ("Discrete Mathematics", "Counting problems", -2, 20,
     "Solve the ten counting problems on the sheet. State which rule you use for each one before "
     "you calculate."),
    ("Discrete Mathematics", "Graphs in a bus network", 10, 20,
     "Draw the campus bus routes as a graph. Find out if a bus can use every road exactly once, "
     "and explain how you know."),
]

# assignment, student, submitted how many days ago, mark, comment, marked how many days ago, note
# A mark of None means that the work is waiting to be marked.
SUBMISSIONS = [
    ("Draw an ER diagram for a library", "Zoya", 7, 17,
     "Clear diagram. The link between loans and copies should be one to many.", 2, ""),
    ("Draw an ER diagram for a library", "Hamdan", 6, 15, "Good entities. Two keys are missing.", 2, ""),
    ("Draw an ER diagram for a library", "Areesha", 8, 19, "Excellent, and well explained.", 2, ""),
    ("Draw an ER diagram for a library", "Danish", 7, 14, "Check the relationship types again.", 2, ""),
    ("Draw an ER diagram for a library", "Mahnoor", 6, 16, "Good. The labels are hard to read.", 2, ""),
    ("Draw an ER diagram for a library", "Saad", 4, 12, "Late, but the main entities are right.", 2, ""),
    ("Draw an ER diagram for a library", "Rameen", 7, 18, "Neat work and a good explanation.", 2, ""),
    ("Normalise the clinic tables", "Hamdan", 3, None, "", None, ""),
    ("Normalise the clinic tables", "Zoya", 2, None, "", None,
     "I split the visits table in two. My reasons are on page 2."),
    ("Normalise the clinic tables", "Areesha", 4, 18, "Every step is clear.", 1, ""),
    ("Normalise the clinic tables", "Danish", 3, 15, "Right result. Say what each step removes.", 1, ""),
    ("Normalise the clinic tables", "Mahnoor", 2, 14, "The visits table is not in third normal form yet.", 1, ""),
    ("Write ten SQL queries", "Danish", 1, None, "", None, "Question 9 has two possible answers. I wrote both."),
    ("Build a contact form", "Areesha", 4, 14, "Works well. The error messages are helpful.", 2, ""),
    ("Build a contact form", "Hamdan", 3, 11, "The email check accepts wrong addresses.", 2, ""),
    ("Build a contact form", "Rameen", 5, 13, "Good. Add labels to the fields.", 2, ""),
    ("Build a contact form", "Mahnoor", 1, None, "", None, "Sorry this is late. The lab was closed."),
    ("Style a timetable page", "Rameen", 0, None, "", None, ""),
    ("Write a lab report summary", "Zoya", 9, 8, "Short and clear. Say what the result means.", 4, ""),
    ("Write a lab report summary", "Hamdan", 8, 7, "Good start. It is 40 words too long.", 4, ""),
    ("Write a lab report summary", "Areesha", 10, 9, "Very easy to follow.", 4, ""),
    ("Write a lab report summary", "Mahnoor", 9, 8, "Good. Explain the short forms.", 4, ""),
    ("Write a lab report summary", "Rameen", 7, 6, "Late. The method takes up most of the summary.", 4, ""),
    ("Edit a confusing notice", "Hamdan", 4, 8, "Much clearer than the original.", 1, ""),
    ("Edit a confusing notice", "Areesha", 5, 9, "Good notes on every change.", 1, ""),
    ("Edit a confusing notice", "Mahnoor", 2, 7, "Late. The new version is clear.", 1, ""),
    ("Edit a confusing notice", "Rameen", 3, 8, "Good. Put the date first.", 1, ""),
    ("Truth tables and proofs", "Hamdan", 11, 15, "Question 8 needs one more step.", 6, ""),
    ("Truth tables and proofs", "Areesha", 12, 20, "All correct.", 6, ""),
    ("Truth tables and proofs", "Danish", 11, 16, "Check the last row in question 5.", 6, ""),
    ("Truth tables and proofs", "Mahnoor", 10, 17, "Good proofs.", 6, ""),
    ("Truth tables and proofs", "Saad", 10, 13, "The tables are right. The proofs are too short.", 6, ""),
    ("Counting problems", "Hamdan", 3, 16, "Good. Two answers count some cases twice.", 1, ""),
    ("Counting problems", "Areesha", 4, 19, "Very clear working.", 1, ""),
    ("Counting problems", "Danish", 3, 17, "Good choice of rules.", 1, ""),
    ("Counting problems", "Mahnoor", 2, 15, "Name the rule before you use it.", 1, ""),
    ("Counting problems", "Saad", 2, 14, "Look at problems 6 and 9 again.", 1, ""),
]


def email_for(name: str) -> str:
    return name.lower().replace(" ", ".") + "@takhti.example"


def link_for(first_name: str, title: str) -> str:
    # example.com is reserved for samples, so no link leads to a real person's page.
    return f"https://example.com/{first_name.lower()}/{title.lower().replace(' ', '-')}"


def days_ago(days: int, hour: int, minute: int) -> datetime:
    """A time on an earlier day. For today, a moment ago, so it is never in the future."""
    if days == 0:
        return datetime.now() - timedelta(minutes=1)
    return datetime.combine(date.today() - timedelta(days=days), time(hour, minute))


def load_sample_data() -> None:
    """Delete everything and load the sample data again."""
    SQLModel.metadata.drop_all(engine)
    SQLModel.metadata.create_all(engine)

    with Session(engine) as session:
        users, courses, assignments = {}, {}, {}

        for role, names in (("teacher", TEACHERS), ("student", STUDENTS)):
            for name in names:
                user = User(name=name, email=email_for(name), role=role,
                            password_hash=hash_password(DEMO_PASSWORD))
                session.add(user)
                users[name.split()[0]] = user
        session.flush()  # gives every user an id

        for title, teacher, places, students, description in COURSES:
            course = Course(title=title, description=description, places=places,
                            teacher_id=users[teacher.split()[0]].id)
            session.add(course)
            session.flush()
            courses[title] = course
            for student in students:
                session.add(Enrolment(student_id=users[student].id, course_id=course.id))

        for course_title, title, due_in, total, instructions in ASSIGNMENTS:
            assignment = Assignment(course_id=courses[course_title].id, title=title,
                                    instructions=instructions, total_marks=total,
                                    due_date=date.today() + timedelta(days=due_in))
            session.add(assignment)
            session.flush()
            assignments[title] = assignment

        for number, row in enumerate(SUBMISSIONS):
            title, student, submitted, mark, comment, marked, note = row
            session.add(Submission(
                assignment_id=assignments[title].id,
                student_id=users[student].id,
                link=link_for(student, title),
                note=note,
                submitted_at=days_ago(submitted, 14 + number % 8, (number * 13) % 60),
                mark=mark,
                comment=comment,
                marked_at=None if marked is None else days_ago(marked, 10, (number * 7) % 60),
            ))
        session.commit()


if __name__ == "__main__":
    load_sample_data()
    print("Sample data is reset. Sign in again if the site is open.")
