"""F6 Mark a submission and F7 Set an assignment."""

from datetime import date, timedelta

import pytest

# F6


def test_waiting_work_is_oldest_first(sign_in):
    waiting = sign_in("Farhana Siddiqui").get("/api/teaching/to-mark").json()
    assert len(waiting) == 5
    times = [item["submittedAt"] for item in waiting]
    assert times == sorted(times)
    assert {item["late"] for item in waiting} == {True, False}


def test_one_teacher_has_nothing_to_mark(sign_in):
    assert sign_in("Waqas Mirza").get("/api/teaching/to-mark").json() == []


def test_class_register_shows_every_student(sign_in, ids):
    page = sign_in("Farhana Siddiqui").get(f"/api/teaching/courses/{ids.course('Database Systems')}").json()
    assert page["studentCount"] == 7
    row = next(item for item in page["assignments"] if item["title"] == "Normalise the clinic tables")
    assert (row["submittedCount"], row["toMarkCount"]) == (5, 2)
    assert len(row["students"]) == 7
    assert [s["name"] for s in row["students"] if s["submission"] is None] == ["Rameen Butt", "Saad Mehmood"]


def test_mark_and_get_the_next_one(sign_in, ids):
    teacher = sign_in("Farhana Siddiqui")
    waiting = [item["id"] for item in teacher.get("/api/teaching/to-mark").json()]
    answer = teacher.put(f"/api/teaching/submissions/{waiting[0]}/mark", json={"mark": 16, "comment": "Good."})
    assert answer.json()["nextSubmissionId"] == waiting[1]
    # The student now sees the mark.
    page = sign_in("Hamdan Rafiq").get(f"/api/assignments/{ids.assignment('Normalise the clinic tables')}").json()
    assert page["submission"]["mark"] == 16


def test_after_the_last_one_there_is_no_next(sign_in):
    teacher = sign_in("Farhana Siddiqui")
    for item in teacher.get("/api/teaching/to-mark").json():
        answer = teacher.put(f"/api/teaching/submissions/{item['id']}/mark", json={"mark": 10})
    assert answer.json()["nextSubmissionId"] is None


@pytest.mark.parametrize("mark, status", [(-1, 422), (21, 422), (0, 200), (20, 200), (4.5, 422)])
def test_mark_must_be_between_0_and_the_total(sign_in, ids, mark, status):
    path = f"/api/teaching/submissions/{ids.submission('Normalise the clinic tables', 'Zoya Anjum')}/mark"
    assert sign_in("Farhana Siddiqui").put(path, json={"mark": mark}).status_code == status


def test_a_mark_can_be_changed(sign_in, ids):
    teacher = sign_in("Farhana Siddiqui")
    path = f"/api/teaching/submissions/{ids.submission('Draw an ER diagram for a library', 'Zoya Anjum')}"
    teacher.put(f"{path}/mark", json={"mark": 18})
    assert teacher.get(path).json()["mark"] == 18


# F7

def in_days(days):
    return (date.today() + timedelta(days=days)).isoformat()


def new_assignment(**changes):
    return {"title": "Design an index", "instructions": "Explain your choice.",
            "dueDate": in_days(5), "totalMarks": 10} | changes


def test_set_an_assignment(sign_in, ids):
    path = f"/api/teaching/courses/{ids.course('Database Systems')}/assignments"
    assert sign_in("Farhana Siddiqui").post(path, json=new_assignment()).status_code == 201
    due_soon = sign_in("Zoya Anjum").get("/api/my-work").json()["dueSoon"]
    assert "Design an index" in [item["title"] for item in due_soon]


def test_due_today_is_allowed(sign_in, ids):
    path = f"/api/teaching/courses/{ids.course('Database Systems')}/assignments"
    assert sign_in("Farhana Siddiqui").post(path, json=new_assignment(dueDate=in_days(0))).status_code == 201


@pytest.mark.parametrize("field, value", [
    ("title", "   "), ("dueDate", in_days(-1)), ("totalMarks", 0), ("totalMarks", 1001),
])
def test_wrong_details_name_the_field(sign_in, ids, field, value):
    path = f"/api/teaching/courses/{ids.course('Database Systems')}/assignments"
    answer = sign_in("Farhana Siddiqui").post(path, json=new_assignment(**{field: value}))
    assert answer.status_code == 422
    assert answer.json()["detail"]["field"] == field
