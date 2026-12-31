"""What a teacher can do: F6 and F7. Every route checks who owns the course."""

from datetime import date, datetime

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlmodel import Session, select

from app.database import get_session
from app.errors import problem
from app.models import Assignment, Course, Enrolment, Submission, User
from app.security import teacher_only
from app.views import assignment_view, submission_view

router = APIRouter(prefix="/api/teaching")


class AssignmentForm(BaseModel):
    title: str
    instructions: str = ""
    dueDate: date
    totalMarks: int


class MarkForm(BaseModel):
    mark: int
    comment: str = ""


def my_course(session: Session, teacher: User, course_id: int) -> Course:
    course = session.get(Course, course_id)
    if course is None or course.teacher_id != teacher.id:
        raise problem(404, "This course was not found.")
    return course


def my_submission(session: Session, teacher: User, submission_id: int):
    """Return the submission, its assignment and its course, if the teacher owns them."""
    submission = session.get(Submission, submission_id)
    if submission is None:
        raise problem(404, "This submission was not found.")
    assignment = session.get(Assignment, submission.assignment_id)
    course = session.get(Course, assignment.course_id)
    if course.teacher_id != teacher.id:
        raise problem(404, "This submission was not found.")
    return submission, assignment, course


def waiting_submissions(session: Session, teacher: User):
    """Work that is not marked yet, oldest first."""
    return session.exec(
        select(Submission, Assignment, Course)
        .join(Assignment, Submission.assignment_id == Assignment.id)
        .join(Course, Assignment.course_id == Course.id)
        .where(Course.teacher_id == teacher.id, Submission.mark == None)  # noqa: E711
        .order_by(Submission.submitted_at, Submission.id)
    ).all()


@router.get("/to-mark")
def to_mark(teacher: User = Depends(teacher_only), session: Session = Depends(get_session)):
    return [
        submission_view(submission, assignment)
        | {
            "student": session.get(User, submission.student_id).name,
            "assignment": assignment_view(assignment, course),
        }
        for submission, assignment, course in waiting_submissions(session, teacher)
    ]


@router.get("/courses/{course_id}")
def class_register(
    course_id: int,
    teacher: User = Depends(teacher_only),
    session: Session = Depends(get_session),
):
    course = my_course(session, teacher, course_id)
    students = session.exec(
        select(User).join(Enrolment).where(Enrolment.course_id == course_id).order_by(User.name)
    ).all()
    assignments = session.exec(
        select(Assignment)
        .where(Assignment.course_id == course_id)
        .order_by(Assignment.due_date, Assignment.id)
    ).all()

    register = []
    for assignment in assignments:
        found = session.exec(select(Submission).where(Submission.assignment_id == assignment.id))
        by_student = {submission.student_id: submission for submission in found}
        register.append(
            assignment_view(assignment, course)
            | {
                "submittedCount": len(by_student),
                "toMarkCount": sum(item.mark is None for item in by_student.values()),
                "students": [
                    {
                        "id": student.id,
                        "name": student.name,
                        "submission": submission_view(by_student.get(student.id), assignment),
                    }
                    for student in students
                ],
            }
        )
    return {
        "course": {"id": course.id, "title": course.title},
        "studentCount": len(students),
        "assignments": register,
    }


@router.post("/courses/{course_id}/assignments", status_code=201)
def set_assignment(
    course_id: int,
    form: AssignmentForm,
    teacher: User = Depends(teacher_only),
    session: Session = Depends(get_session),
):
    course = my_course(session, teacher, course_id)
    if not form.title.strip():
        raise problem(422, "Enter a title.", "title")
    if form.dueDate < date.today():
        raise problem(422, "This date is in the past. Choose today or a later day.", "dueDate")
    if not 1 <= form.totalMarks <= 1000:
        raise problem(422, "Enter a whole number from 1 to 1000.", "totalMarks")

    assignment = Assignment(
        course_id=course.id,
        title=form.title.strip(),
        instructions=form.instructions.strip(),
        due_date=form.dueDate,
        total_marks=form.totalMarks,
    )
    session.add(assignment)
    session.commit()
    return assignment_view(assignment, course)


@router.get("/submissions/{submission_id}")
def open_submission(
    submission_id: int,
    teacher: User = Depends(teacher_only),
    session: Session = Depends(get_session),
):
    submission, assignment, course = my_submission(session, teacher, submission_id)
    return submission_view(submission, assignment) | {
        "student": session.get(User, submission.student_id).name,
        "assignment": assignment_view(assignment, course),
    }


@router.put("/submissions/{submission_id}/mark")
def save_mark(
    submission_id: int,
    form: MarkForm,
    teacher: User = Depends(teacher_only),
    session: Session = Depends(get_session),
):
    submission, assignment, _course = my_submission(session, teacher, submission_id)
    if not 0 <= form.mark <= assignment.total_marks:
        raise problem(422, f"Enter a whole number from 0 to {assignment.total_marks}.", "mark")

    submission.mark = form.mark
    submission.comment = form.comment.strip()
    submission.marked_at = datetime.now()
    session.add(submission)
    session.commit()

    waiting = waiting_submissions(session, teacher)
    return {
        "submission": submission_view(submission, assignment),
        "nextSubmissionId": waiting[0][0].id if waiting else None,
    }
