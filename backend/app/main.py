"""Starts the API. Run it from the backend folder:  uvicorn app.main:app"""

import secrets
from contextlib import asynccontextmanager

from fastapi import Cookie, Depends, FastAPI, Response
from pydantic import BaseModel
from sqlalchemy import inspect
from sqlmodel import Session, select

from app import student_routes, teacher_routes
from app.database import engine, get_session
from app.errors import problem
from app.models import SignInSession, User
from app.sample_data import load_sample_data
from app.security import COOKIE_NAME, password_matches, signed_in_user
from app.views import user_view


@asynccontextmanager
async def lifespan(_app):
    # On the very first start there is no data yet, so load the sample data.
    if not inspect(engine).has_table("user"):
        load_sample_data()
    yield


app = FastAPI(title="Takhti", lifespan=lifespan)
app.include_router(student_routes.router)
app.include_router(teacher_routes.router)


class SignInForm(BaseModel):
    email: str
    password: str


@app.post("/api/sign-in")
def sign_in(form: SignInForm, response: Response, session: Session = Depends(get_session)):
    user = session.exec(select(User).where(User.email == form.email.strip().lower())).first()
    if user is None or not password_matches(form.password, user.password_hash):
        # The same message for both, so nobody can find out which emails exist.
        raise problem(400, "The email or password is wrong. Check both and sign in again.")

    token = secrets.token_urlsafe(32)
    session.add(SignInSession(token=token, user_id=user.id))
    session.commit()
    # httponly: scripts on the page cannot read the cookie.
    response.set_cookie(COOKIE_NAME, token, httponly=True, samesite="lax")
    return user_view(session, user)


@app.post("/api/sign-out")
def sign_out(
    response: Response,
    takhti_session: str | None = Cookie(default=None),
    session: Session = Depends(get_session),
):
    saved = session.get(SignInSession, takhti_session) if takhti_session else None
    if saved:
        session.delete(saved)
        session.commit()
    response.delete_cookie(COOKIE_NAME)
    return {"signedOut": True}


@app.get("/api/me")
def me(user: User = Depends(signed_in_user), session: Session = Depends(get_session)):
    return user_view(session, user)
