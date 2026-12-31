"""The database tables."""

from datetime import date

from pydantic import NaiveDatetime  # local time, without a time zone
from sqlmodel import Field, SQLModel, UniqueConstraint


class User(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str
    email: str = Field(unique=True, index=True)
    password_hash: str
    role: str  # "student" or "teacher"


class SignInSession(SQLModel, table=True):
    """One row for each signed-in browser. The token is kept in a cookie."""

    token: str = Field(primary_key=True)
    user_id: int = Field(foreign_key="user.id")


class Course(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    title: str
    description: str
    places: int
    teacher_id: int = Field(foreign_key="user.id")


class Enrolment(SQLModel, table=True):
    __table_args__ = (UniqueConstraint("student_id", "course_id"),)

    id: int | None = Field(default=None, primary_key=True)
    student_id: int = Field(foreign_key="user.id")
    course_id: int = Field(foreign_key="course.id")


class Assignment(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    course_id: int = Field(foreign_key="course.id")
    title: str
    instructions: str
    due_date: date  # work is due at 11:59 pm on this day
    total_marks: int


class Submission(SQLModel, table=True):
    """A student has at most one submission for each assignment."""

    __table_args__ = (UniqueConstraint("student_id", "assignment_id"),)

    id: int | None = Field(default=None, primary_key=True)
    assignment_id: int = Field(foreign_key="assignment.id")
    student_id: int = Field(foreign_key="user.id")
    link: str
    note: str = ""
    submitted_at: NaiveDatetime
    mark: int | None = None  # None means "not marked yet"
    comment: str = ""
    marked_at: NaiveDatetime | None = None
