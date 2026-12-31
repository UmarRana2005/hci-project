"""Passwords, sign-in cookies and role checks. Demo level only."""

import hashlib
import hmac
import secrets

from fastapi import Cookie, Depends
from sqlmodel import Session

from app.database import get_session
from app.errors import problem
from app.models import SignInSession, User

COOKIE_NAME = "takhti_session"


def make_hash(password: str, salt: bytes) -> str:
    return hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1).hex()


def hash_password(password: str) -> str:
    """Return "salt:hash". Each password gets its own random salt."""
    salt = secrets.token_bytes(16)
    return f"{salt.hex()}:{make_hash(password, salt)}"


def password_matches(password: str, stored: str) -> bool:
    salt, saved_hash = stored.split(":")
    return hmac.compare_digest(make_hash(password, bytes.fromhex(salt)), saved_hash)


def signed_in_user(
    takhti_session: str | None = Cookie(default=None),
    session: Session = Depends(get_session),
) -> User:
    sign_in = session.get(SignInSession, takhti_session) if takhti_session else None
    if sign_in is None:
        raise problem(401, "Sign in to see this page.")
    return session.get(User, sign_in.user_id)


def student_only(user: User = Depends(signed_in_user)) -> User:
    if user.role != "student":
        raise problem(403, "Only students can do this.")
    return user


def teacher_only(user: User = Depends(signed_in_user)) -> User:
    if user.role != "teacher":
        raise problem(403, "Only teachers can do this.")
    return user
