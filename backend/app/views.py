"""Turns database rows into the data that the screens need."""

from sqlmodel import Session, func, select

from app.models import Assignment, Course, Enrolment, Submission, User


def is_late(submission: Submission, assignment: Assignment) -> bool:
    return submission.submitted_at.date() > assignment.due_date


def places_left(session: Session, course: Course) -> int:
    taken = session.exec(
        select(func.count()).select_from(Enrolment).where(Enrolment.course_id == course.id)
    ).one()
    return course.places - taken


def user_view(session: Session, user: User) -> dict:
    """The signed-in user. A teacher's courses are needed for the tabs."""
    courses = []
    if user.role == "teacher":
        found = session.exec(
            select(Course).where(Course.teacher_id == user.id).order_by(Course.id)
        )
        courses = [{"id": course.id, "title": course.title} for course in found]
    return {"id": user.id, "name": user.name, "role": user.role, "courses": courses}


def course_view(session: Session, course: Course) -> dict:
    return {
        "id": course.id,
        "title": course.title,
        "description": course.description,
        "teacher": session.get(User, course.teacher_id).name,
        "places": course.places,
        "placesLeft": places_left(session, course),
    }


def submission_view(submission: Submission | None, assignment: Assignment) -> dict | None:
    if submission is None:
        return None
    return {
        "id": submission.id,
        "link": submission.link,
        "note": submission.note,
        "submittedAt": submission.submitted_at,
        "late": is_late(submission, assignment),
        "mark": submission.mark,
        "comment": submission.comment,
        "markedAt": submission.marked_at,
    }


def assignment_view(assignment: Assignment, course: Course) -> dict:
    return {
        "id": assignment.id,
        "title": assignment.title,
        "instructions": assignment.instructions,
        "dueDate": assignment.due_date,
        "totalMarks": assignment.total_marks,
        "course": {"id": course.id, "title": course.title},
    }
