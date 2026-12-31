"""Shared test setup. The tests use their own database file, never takhti.db."""

import os
import sqlite3
import tempfile
from pathlib import Path

TEST_FILE = Path(tempfile.mkdtemp()) / "test.db"
os.environ["TAKHTI_DB"] = str(TEST_FILE)  # must be set before the app is imported

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.sample_data import DEMO_PASSWORD, email_for, load_sample_data


@pytest.fixture(scope="session")
def loaded_copy():
    """Load the sample data once and keep a copy. Hashing passwords is slow."""
    load_sample_data()
    copy = sqlite3.connect(":memory:")
    with sqlite3.connect(TEST_FILE) as source:
        source.backup(copy)
    return copy


@pytest.fixture(autouse=True)
def fresh_data(loaded_copy):
    """Every test starts with the same fresh sample data."""
    target = sqlite3.connect(TEST_FILE)
    loaded_copy.backup(target)
    target.close()


@pytest.fixture
def visitor():
    """Someone who is not signed in."""
    return TestClient(app)


@pytest.fixture
def sign_in():
    """Call sign_in("Zoya Anjum") to get a signed-in browser."""

    def _sign_in(name):
        client = TestClient(app)
        answer = client.post(
            "/api/sign-in", json={"email": email_for(name), "password": DEMO_PASSWORD}
        )
        assert answer.status_code == 200
        return client

    return _sign_in


@pytest.fixture
def ids():
    """Find the id of a course, assignment or submission by its name."""
    from sqlmodel import Session, select

    from app.database import engine
    from app.models import Assignment, Course, Submission, User

    class Ids:
        def course(self, title):
            with Session(engine) as session:
                return session.exec(select(Course.id).where(Course.title == title)).one()

        def assignment(self, title):
            with Session(engine) as session:
                return session.exec(select(Assignment.id).where(Assignment.title == title)).one()

        def submission(self, title, student):
            with Session(engine) as session:
                return session.exec(
                    select(Submission.id).join(User)
                    .where(Submission.assignment_id == self.assignment(title), User.name == student)
                ).one()

    return Ids()
