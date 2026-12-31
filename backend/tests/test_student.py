"""F2 See my work, F3 Enrol, F4 Submit and F5 See my mark."""

import pytest

LINK = "https://example.com/zoya/work"


def titles(items):
    return [item["title"] for item in items]


# F2

def test_my_work_has_three_groups(sign_in):
    work = sign_in("Zoya Anjum").get("/api/my-work").json()
    assert titles(work["overdue"]) == ["Edit a confusing notice"]
    assert titles(work["dueSoon"]) == ["Write ten SQL queries", "Describe a process in steps"]
    assert titles(work["recentlyMarked"]) == ["Draw an ER diagram for a library", "Write a lab report summary"]


def test_new_student_has_no_courses(sign_in):
    work = sign_in("Taha Javed").get("/api/my-work").json()
    assert work == {"hasCourses": False, "overdue": [], "dueSoon": [], "recentlyMarked": []}


def test_a_student_with_courses_can_have_nothing_due(sign_in):
    work = sign_in("Danish Latif").get("/api/my-work").json()
    assert work["hasCourses"] and work["overdue"] == [] and work["dueSoon"] == []


def test_course_page_groups_the_work(sign_in, ids):
    page = sign_in("Zoya Anjum").get(f"/api/courses/{ids.course('Database Systems')}").json()
    assert titles(page["toDo"]) == ["Write ten SQL queries", "Explain a transaction failure"]
    assert titles(page["submitted"]) == ["Normalise the clinic tables"]
    assert titles(page["marked"]) == ["Draw an ER diagram for a library"]


def test_a_course_can_have_no_assignments(sign_in, ids):
    page = sign_in("Danish Latif").get(f"/api/courses/{ids.course('Discrete Mathematics')}").json()
    assert page["toDo"] == page["submitted"] == page["marked"] == []


# F3

def test_enrol_and_undo(sign_in, ids):
    client = sign_in("Taha Javed")
    path = f"/api/courses/{ids.course('Web Programming')}/enrolment"
    assert client.post(path).json()["placesLeft"] == 2
    assert titles(client.get("/api/courses").json()["yours"]) == ["Web Programming"]
    assert client.delete(path).json()["placesLeft"] == 3
    assert client.get("/api/courses").json()["yours"] == []


def test_enrolling_twice_takes_one_place(sign_in, ids):
    client = sign_in("Taha Javed")
    path = f"/api/courses/{ids.course('Web Programming')}/enrolment"
    client.post(path)
    assert client.post(path).json()["placesLeft"] == 2


def test_a_full_course_cannot_be_joined(sign_in, ids):
    client = sign_in("Taha Javed")
    answer = client.post(f"/api/courses/{ids.course('Discrete Mathematics')}/enrolment")
    assert answer.status_code == 409
    assert "is full" in answer.json()["detail"]["message"]
    assert client.get("/api/courses").json()["yours"] == []


def test_enrolment_stays_once_work_is_submitted(sign_in, ids):
    path = f"/api/courses/{ids.course('Database Systems')}/enrolment"
    assert sign_in("Zoya Anjum").delete(path).status_code == 409


# F4

def submission_path(ids, title):
    return f"/api/assignments/{ids.assignment(title)}/submission"


def test_submit_on_time(sign_in, ids):
    client = sign_in("Zoya Anjum")
    form = {"link": f"  {LINK}  ", "note": "Done"}
    saved = client.put(submission_path(ids, "Write ten SQL queries"), json=form).json()
    assert saved["link"] == LINK
    assert saved["late"] is False
    assert titles(client.get("/api/my-work").json()["dueSoon"]) == ["Describe a process in steps"]


def test_late_work_is_accepted_and_labelled(sign_in, ids):
    answer = sign_in("Zoya Anjum").put(submission_path(ids, "Edit a confusing notice"), json={"link": LINK})
    assert answer.status_code == 200
    assert answer.json()["late"] is True


@pytest.mark.parametrize("link", [
    "", "   ", "my homework", "example.com/work", "ftp://example.com/work",
    "javascript:alert(1)", "https://", "https://example", "https://example.com/my work",
])
def test_a_wrong_link_is_refused(sign_in, ids, link):
    client = sign_in("Zoya Anjum")
    answer = client.put(submission_path(ids, "Write ten SQL queries"), json={"link": link})
    assert answer.status_code == 422
    assert answer.json()["detail"]["field"] == "link"
    assert client.get(f"/api/assignments/{ids.assignment('Write ten SQL queries')}").json()["submission"] is None


def test_replace_and_undo_before_marking(sign_in, ids):
    client = sign_in("Zoya Anjum")
    path = submission_path(ids, "Write ten SQL queries")
    first = client.put(path, json={"link": LINK}).json()
    second = client.put(path, json={"link": LINK + "-2"}).json()
    assert second["id"] == first["id"] and second["link"] == LINK + "-2"
    assert client.delete(path).status_code == 200
    assert client.delete(path).status_code == 404


def test_marked_work_cannot_be_replaced_or_undone(sign_in, ids):
    client = sign_in("Zoya Anjum")
    path = submission_path(ids, "Draw an ER diagram for a library")
    assert client.put(path, json={"link": LINK}).status_code == 409
    assert client.delete(path).status_code == 409


# F5

def test_see_mark_and_comment(sign_in, ids):
    client = sign_in("Zoya Anjum")
    marked = client.get(f"/api/assignments/{ids.assignment('Draw an ER diagram for a library')}").json()
    assert marked["submission"]["mark"] == 17
    assert marked["submission"]["comment"].startswith("Clear diagram")


def test_not_marked_yet(sign_in, ids):
    client = sign_in("Zoya Anjum")
    page = client.get(f"/api/assignments/{ids.assignment('Normalise the clinic tables')}").json()
    assert page["submission"]["mark"] is None
