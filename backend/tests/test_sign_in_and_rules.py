"""F1 Sign in and out, and the checks on role and ownership."""

import pytest
from sqlmodel import Session, select

from app.database import engine
from app.models import User
from app.sample_data import DEMO_PASSWORD, email_for


def test_sign_in_returns_the_role(visitor):
    answer = visitor.post("/api/sign-in", json={"email": email_for("Zoya Anjum"), "password": DEMO_PASSWORD})
    assert answer.status_code == 200
    assert answer.json()["role"] == "student"
    assert visitor.get("/api/me").json()["name"] == "Zoya Anjum"


def test_teacher_gets_only_their_own_courses(sign_in):
    courses = sign_in("Waqas Mirza").get("/api/me").json()["courses"]
    assert [course["title"] for course in courses] == ["Technical Writing", "Discrete Mathematics"]


@pytest.mark.parametrize("email, password", [
    (email_for("Zoya Anjum"), "wrong"),
    ("nobody@takhti.example", DEMO_PASSWORD),
])
def test_wrong_details_give_the_same_message(visitor, email, password):
    answer = visitor.post("/api/sign-in", json={"email": email, "password": password})
    assert answer.status_code == 400
    assert "email or password is wrong" in answer.json()["detail"]["message"]


def test_sign_out_ends_the_session(sign_in):
    client = sign_in("Zoya Anjum")
    cookie = dict(client.cookies)
    client.post("/api/sign-out")
    assert client.get("/api/me").status_code == 401
    # An old copy of the cookie must not work either.
    client.cookies.update(cookie)
    assert client.get("/api/me").status_code == 401


def test_passwords_are_salted_hashes():
    with Session(engine) as session:
        stored = session.exec(select(User.password_hash)).all()
    assert all(DEMO_PASSWORD not in value for value in stored)
    # Everyone has the same password, but the salt makes every hash different.
    assert len(set(stored)) == len(stored)


STUDENT_PAGES = ["/api/my-work", "/api/courses", "/api/courses/1", "/api/assignments/1"]
TEACHER_PAGES = ["/api/teaching/to-mark", "/api/teaching/courses/1", "/api/teaching/submissions/1"]


@pytest.mark.parametrize("path", STUDENT_PAGES + TEACHER_PAGES)
def test_signed_out_users_see_nothing(visitor, path):
    assert visitor.get(path).status_code == 401


def test_a_student_cannot_use_teacher_pages(sign_in):
    client = sign_in("Zoya Anjum")
    for path in TEACHER_PAGES:
        assert client.get(path).status_code == 403
    assert client.put("/api/teaching/submissions/1/mark", json={"mark": 20}).status_code == 403
    form = {"title": "Extra", "dueDate": "2999-01-01", "totalMarks": 10}
    assert client.post("/api/teaching/courses/1/assignments", json=form).status_code == 403


def test_a_teacher_cannot_use_student_pages(sign_in):
    client = sign_in("Farhana Siddiqui")
    for path in STUDENT_PAGES:
        assert client.get(path).status_code == 403
    assert client.post("/api/courses/1/enrolment").status_code == 403


def test_a_teacher_cannot_open_another_teachers_course(sign_in, ids):
    client = sign_in("Waqas Mirza")
    course = ids.course("Database Systems")
    submission = ids.submission("Normalise the clinic tables", "Zoya Anjum")
    form = {"title": "Extra", "dueDate": "2999-01-01", "totalMarks": 10}
    assert client.get(f"/api/teaching/courses/{course}").status_code == 404
    assert client.post(f"/api/teaching/courses/{course}/assignments", json=form).status_code == 404
    assert client.get(f"/api/teaching/submissions/{submission}").status_code == 404
    assert client.put(f"/api/teaching/submissions/{submission}/mark", json={"mark": 1}).status_code == 404


def test_a_student_cannot_open_a_course_they_are_not_in(sign_in, ids):
    client = sign_in("Zoya Anjum")
    assert client.get(f"/api/courses/{ids.course('Web Programming')}").status_code == 404
    assignment = ids.assignment("Build a contact form")
    assert client.get(f"/api/assignments/{assignment}").status_code == 404
    form = {"link": "https://example.com/work"}
    assert client.put(f"/api/assignments/{assignment}/submission", json=form).status_code == 404


def test_a_student_sees_only_their_own_submission(sign_in, ids):
    path = f"/api/assignments/{ids.assignment('Normalise the clinic tables')}"
    assert "/zoya/" in sign_in("Zoya Anjum").get(path).json()["submission"]["link"]
    assert sign_in("Rameen Butt").get(path).json()["submission"] is None
