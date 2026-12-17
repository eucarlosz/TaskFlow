import pytest

from fastapi.testclient import TestClient

from backend.app.main import app

from backend.app.api.dependencies import (
    get_task_service,
    get_current_user,
)

from backend.app.models.user import User

from backend.app.repositories.task_repository import (
    TaskRepository,
)

from backend.app.services.task_service import TaskService


@pytest.fixture
def client():
    repository = TaskRepository()
    service = TaskService(repository)

    test_user = User(
        id=1,
        name="Carlos Teste",
        email="carlos@example.com",
        hashed_password="test-only",
        is_active=True,
    )

    app.dependency_overrides[get_task_service] = (
        lambda: service
    )

    app.dependency_overrides[get_current_user] = (
        lambda: test_user
    )

    try:
        with TestClient(app) as test_client:
            yield test_client

    finally:
        app.dependency_overrides.pop(
            get_task_service, None
        )

        app.dependency_overrides.pop(
            get_current_user, None
        )


@pytest.fixture
def task_data():
    return {
        "title": "Desenvolver TaskFlow 2.0",
        "description": "Criar uma API REST",
        "priority": "high",
        "status": "pending",
    }


def test_root(client):
    response = client.get("/")

    assert response.status_code == 200
    assert response.json()["application"] == "TaskFlow"


def test_health_check(client):
    response = client.get("/api/v1/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_create_task(client, task_data):
    response = client.post(
        "/api/v1/tasks/",
        json=task_data,
    )

    assert response.status_code == 201
    assert response.json()["title"] == task_data["title"]
    assert response.json()["id"] == 1


def test_list_tasks(client, task_data):
    client.post(
        "/api/v1/tasks/",
        json=task_data,
    )

    response = client.get("/api/v1/tasks/")

    assert response.status_code == 200
    assert len(response.json()) == 1


def test_get_task(client, task_data):
    created = client.post(
        "/api/v1/tasks/",
        json=task_data,
    )

    task_id = created.json()["id"]

    response = client.get(
        f"/api/v1/tasks/{task_id}"
    )

    assert response.status_code == 200
    assert response.json()["id"] == task_id


def test_update_task(client, task_data):
    created = client.post(
        "/api/v1/tasks/",
        json=task_data,
    )

    task_id = created.json()["id"]

    response = client.patch(
        f"/api/v1/tasks/{task_id}",
        json={"status": "in_progress"},
    )

    assert response.status_code == 200
    assert response.json()["status"] == "in_progress"
    assert response.json()["title"] == task_data["title"]


def test_delete_task(client, task_data):
    created = client.post(
        "/api/v1/tasks/",
        json=task_data,
    )

    task_id = created.json()["id"]

    response = client.delete(
        f"/api/v1/tasks/{task_id}"
    )

    assert response.status_code == 204

    response = client.get(
        f"/api/v1/tasks/{task_id}"
    )

    assert response.status_code == 404


def test_task_not_found(client):
    response = client.get("/api/v1/tasks/999")

    assert response.status_code == 404


def test_invalid_title(client, task_data):
    task_data["title"] = ""

    response = client.post(
        "/api/v1/tasks/",
        json=task_data,
    )

    assert response.status_code == 422


def test_invalid_priority(client, task_data):
    task_data["priority"] = "invalid"

    response = client.post(
        "/api/v1/tasks/",
        json=task_data,
    )

    assert response.status_code == 422


def test_invalid_status(client, task_data):
    task_data["status"] = "invalid"

    response = client.post(
        "/api/v1/tasks/",
        json=task_data,
    )

    assert response.status_code == 422


@pytest.mark.parametrize(
    "method,path",
    [
        ("GET", "/api/v1/tasks/"),
        ("GET", "/api/v1/tasks/1"),
        ("POST", "/api/v1/tasks/"),
        ("PATCH", "/api/v1/tasks/1"),
        ("DELETE", "/api/v1/tasks/1"),
    ],
)
def test_tasks_require_authentication(method, path):
    with TestClient(app) as test_client:
        response = test_client.request(
            method,
            path,
            json={"title": "Teste"},
        )

    assert response.status_code == 401