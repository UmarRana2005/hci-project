"""One shape for every error: a message, and the field it belongs to."""

from fastapi import HTTPException


def problem(status: int, message: str, field: str | None = None) -> HTTPException:
    return HTTPException(status, detail={"message": message, "field": field})
