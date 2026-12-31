import pytest

from test_project_api import (
    environment,
    create_task,
    TASKS,
)


def test_create_task_with_due_date(environment):
    client, headers, _ = environment

    task = create_task(
        client, headers, due_date="2027-01-15"
    )

    assert task["due_date"] == "2027-01-15"


def test_create_task_without_due_date(environment):
    client, headers, _ = environment

    task = create_task(client, headers)

    assert task["due_date"] is None


def test_get_task_due_date(environment):
    client, headers, _ = environment

    task = create_task(
        client, headers, due_date="2027-01-15"
    )

    response = client.get(
        f"{TASKS}/{task['id']}",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["due_date"] == "2027-01-15"


def test_update_task_due_date(environment):
    client, headers, _ = environment

    task = create_task(
        client, headers, due_date="2027-01-15"
    )

    response = client.patch(
        f"{TASKS}/{task['id']}",
        headers=headers,
        json={"due_date": "2027-01-20"},
    )

    assert response.status_code == 200
    assert response.json()["due_date"] == "2027-01-20"


def test_remove_task_due_date(environment):
    client, headers, _ = environment

    task = create_task(
        client, headers, due_date="2027-01-15"
    )

    response = client.patch(
        f"{TASKS}/{task['id']}",
        headers=headers,
        json={"due_date": None},
    )

    assert response.status_code == 200
    assert response.json()["due_date"] is None

    response = client.get(
        f"{TASKS}/{task['id']}",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["due_date"] is None


def test_preserve_due_date_when_updating_status(environment):
    client, headers, _ = environment

    task = create_task(
        client, headers, due_date="2027-01-15"
    )

    response = client.patch(
        f"{TASKS}/{task['id']}",
        headers=headers,
        json={"status": "in_progress"},
    )

    assert response.status_code == 200
    assert response.json()["status"] == "in_progress"
    assert response.json()["due_date"] == "2027-01-15"


@pytest.mark.parametrize(
    "invalid_date",
    [
        "2027-02-30",
        "2027-13-01",
        "data-invalida",
    ],
)
def test_reject_invalid_due_date(environment, invalid_date):
    client, headers, _ = environment

    task = create_task(
        client, headers, due_date="2027-01-15"
    )

    response = client.patch(
        f"{TASKS}/{task['id']}",
        headers=headers,
        json={"due_date": invalid_date},
    )

    assert response.status_code == 422

    response = client.get(
        f"{TASKS}/{task['id']}",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["due_date"] == "2027-01-15"


def test_reject_invalid_due_date_on_create(environment):
    client, headers, _ = environment

    response = client.post(
        f"{TASKS}/",
        headers=headers,
        json={
            "title": "Tarefa invalida",
            "due_date": "2027-02-30",
        },
    )

    assert response.status_code == 422


def test_accept_leap_year_due_date(environment):
    client, headers, _ = environment

    task = create_task(
        client, headers, due_date="2028-02-29"
    )

    assert task["due_date"] == "2028-02-29"


def test_cannot_update_another_users_due_date(environment):
    client, headers1, headers2 = environment

    task = create_task(
        client, headers1, due_date="2027-01-15"
    )

    response = client.patch(
        f"{TASKS}/{task['id']}",
        headers=headers2,
        json={"due_date": "2027-02-01"},
    )

    assert response.status_code == 404

    response = client.get(
        f"{TASKS}/{task['id']}",
        headers=headers1,
    )

    assert response.status_code == 200
    assert response.json()["due_date"] == "2027-01-15"
