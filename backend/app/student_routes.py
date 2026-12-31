"""What a student can do: F2, F3, F4 and F5."""

import re
from datetime import date, datetime, timedelta

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, select

from app.database import get_session
from app.errors import problem
from app.models import Assignment, Course, Enrolment, Submission, User
from app.security import student_only
from app.views import assignment_view, course_view, places_left, submission_view

router = APIRouter(prefix="/api")

# http:// or https://, then a site name with a dot in it, and no spaces.
# The same rule is in frontend/src/checks.js.
LINK_RULE = re.compile(r"https?://[^\s/?#]+\.[^\s/?#]+\S*", re.IGNORECASE)


class SubmissionForm(BaseModel):
    link: str
    note: str = ""


def find_enrolment(session: Session, student: User, course_id: int) -> Enrolment | None:
    return session.exec(
        select(Enrolment).where(
            Enrolment.student_id == student.id, Enrolment.course_id == course_id
        )
    ).first()


def find_submission(session: Session, student: User, assignment_id: int) -> Submission | None:
    return session.exec(
        select(Submission).where(
            Submission.student_id == student.id, Submission.assignment_id == assignment_id
        )
    ).first()


def my_assignment(session: Session, student: User, assignment_id: int) -> Assignment:
    """Return the assignment only if the student is enrolled in its course."""
    assignment = session.get(Assignment, assignment_id)
    if assignment is None or not find_enrolment(session, student, assignment.course_id):
        raise problem(404, "This assignment was not found.")
    return assignment


def work_in_course(session: Session, student: User, course: Course) -> list[dict]:
    """Every assignment in a course with this student's own submission."""
    assignments = session.exec(
        select(Assignment)
        .where(Assignment.course_id == course.id)
        .order_by(Assignment.due_date, Assignment.id)
    )
    return [
        assignment_view(item, course)
        | {"submission": submission_view(find_submission(session, student, item.id), item)}
        for item in assignments
    ]


@router.get("/my-work")
def my_work(student: User = Depends(student_only), session: Session = Depends(get_session)):
    courses = session.exec(
        select(Course).join(Enrolment).where(Enrolment.student_id == student.id)
    ).all()
    work = [item for course in courses for item in work_in_course(session, student, course)]
    work.sort(key=lambda item: item["dueDate"])

    today = date.today()
    next_week = today + timedelta(days=7)
    two_weeks_ago = datetime.now() - timedelta(days=14)

    not_submitted = [item for item in work if item["submission"] is None]
    marked = [
        item
        for item in work
        if item["submission"]
        and item["submission"]["markedAt"]
        and item["submission"]["markedAt"] >= two_weeks_ago
    ]
    marked.sort(key=lambda item: item["submission"]["markedAt"], reverse=True)

    return {
        "hasCourses": len(courses) > 0,
        "overdue": [item for item in not_submitted if item["dueDate"] < today],
        "dueSoon": [item for item in not_submitted if today <= item["dueDate"] <= next_week],
        "recentlyMarked": marked,
    }


@router.get("/courses")
def list_courses(student: User = Depends(student_only), session: Session = Depends(get_session)):
    yours, open_courses = [], []
    for course in session.exec(select(Course).order_by(Course.title)):
        enrolled = find_enrolment(session, student, course.id)
        (yours if enrolled else open_courses).append(course_view(session, course))
    return {"yours": yours, "open": open_courses}


@router.post("/courses/{course_id}/enrolment", status_code=201)
def enrol(
    course_id: int,
    student: User = Depends(student_only),
    session: Session = Depends(get_session),
):
    course = session.get(Course, course_id)
    if course is None:
        raise problem(404, "This course was not found.")

    if not find_enrolment(session, student, course_id):
        if places_left(session, course) <= 0:
            raise problem(
                409, f"{course.title} is full. The last place was just taken. Choose another course."
            )
        session.add(Enrolment(student_id=student.id, course_id=course_id))
        session.commit()
    return course_view(session, course)


@router.delete("/courses/{course_id}/enrolment")
def undo_enrolment(
    course_id: int,
    student: User = Depends(student_only),
    session: Session = Depends(get_session),
):
    enrolment = find_enrolment(session, student, course_id)
    if enrolment is None:
        raise problem(404, "You are not enrolled in this course.")

    course = session.get(Course, course_id)
    if any(item["submission"] for item in work_in_course(session, student, course)):
        raise problem(409, "You have submitted work in this course, so enrolment cannot be undone.")
    session.delete(enrolment)
    session.commit()
    return course_view(session, course)


@router.get("/courses/{course_id}")
def open_course(
    course_id: int,
    student: User = Depends(student_only),
    session: Session = Depends(get_session),
):
    course = session.get(Course, course_id)
    if course is None or not find_enrolment(session, student, course_id):
        raise problem(404, "This course was not found.")

    work = work_in_course(session, student, course)
    submitted = [item for item in work if item["submission"]]
    return {
        "course": course_view(session, course),
        "toDo": [item for item in work if item["submission"] is None],
        "submitted": [item for item in submitted if item["submission"]["mark"] is None],
        "marked": [item for item in submitted if item["submission"]["mark"] is not None],
    }


@router.get("/assignments/{assignment_id}")
def open_assignment(
    assignment_id: int,
    student: User = Depends(student_only),
    session: Session = Depends(get_session),
):
    assignment = my_assignment(session, student, assignment_id)
    course = session.get(Course, assignment.course_id)
    submission = find_submission(session, student, assignment_id)
    return assignment_view(assignment, course) | {
        "submission": submission_view(submission, assignment)
    }


@router.put("/assignments/{assignment_id}/submission")
def submit(
    assignment_id: int,
    form: SubmissionForm,
    student: User = Depends(student_only),
    session: Session = Depends(get_session),
):
    """Submit for the first time, or replace a submission that is not marked."""
    assignment = my_assignment(session, student, assignment_id)
    link = form.link.strip()
    if not LINK_RULE.fullmatch(link):
        raise problem(
            422, "This link is not valid. Paste a full link that starts with http:// or https://.", "link"
        )

    submission = find_submission(session, student, assignment_id)
    if submission is None:
        submission = Submission(assignment_id=assignment_id, student_id=student.id, link=link,
                                submitted_at=datetime.now())
    elif submission.mark is not None:
        raise problem(409, "This work is already marked, so the link cannot be replaced.")

    submission.link = link
    submission.note = form.note.strip()
    submission.submitted_at = datetime.now()
    session.add(submission)
    try:
        session.commit()
    except IntegrityError:
        # The same student submitted twice at the same moment.
        session.rollback()
        raise problem(409, "This work was already submitted. Refresh the page to see it.")
    return submission_view(submission, assignment)


@router.delete("/assignments/{assignment_id}/submission")
def undo_submission(
    assignment_id: int,
    student: User = Depends(student_only),
    session: Session = Depends(get_session),
):
    my_assignment(session, student, assignment_id)
    submission = find_submission(session, student, assignment_id)
    if submission is None:
        raise problem(404, "There is no submission to undo.")
    if submission.mark is not None:
        raise problem(409, "This work is already marked, so it cannot be undone.")
    session.delete(submission)
    session.commit()
    return {"undone": True}
