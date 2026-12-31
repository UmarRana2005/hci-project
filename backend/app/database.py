"""Opens the SQLite file and gives each request its own database session."""

import os
from pathlib import Path

from sqlalchemy import event
from sqlmodel import Session, create_engine

# The tests set TAKHTI_DB so that they never touch the real file.
DEFAULT_FILE = Path(__file__).parent.parent / "takhti.db"
DATABASE_FILE = os.environ.get("TAKHTI_DB", str(DEFAULT_FILE))

engine = create_engine(
    f"sqlite:///{DATABASE_FILE}",
    connect_args={"check_same_thread": False},
)


@event.listens_for(engine, "connect")
def turn_on_foreign_keys(connection, _record):
    """SQLite ignores links between tables unless this is switched on."""
    connection.execute("PRAGMA foreign_keys = ON")


def get_session():
    with Session(engine) as session:
        yield session
