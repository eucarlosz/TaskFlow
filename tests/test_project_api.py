from datetime import datetime, timezone

import pytest

from fastapi.testclient import TestClient

from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.app.main import app
from backend.app.core.config import get_settings
from backend.app.core.security import create_access_token

from backend.app.db.base import Base
from backend.app.db.session import get_db

from backend.app.models.user import User
from backend.app.models.project import Project
from backend.app.models.task import Task


PROJECTS = "/api/v1/projects"
TASKS = "/api/v1/tasks"


@pytest.fixture
def environment(monkeypatch):

    monkeypatch.setenv(
        "JWT_SECRET_KEY",
        "taskflow-project-test-secret-key-2026",
    )

    get_settings.cache_clear()

    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    @event.listens_for(engine, "connect")
    def enable_foreign_keys(connection, record):
        cursor = connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    TestingSessionLocal = sessionmaker(
        bind=engine,
        autoflush=False,
        autocommit=False,
    )

    Base.metadata.create_all(bind=engine)

    now = datetime.now(timezone.utc)

    with TestingSessionLocal() as db:

        db.add_all([
            User(
                id=1,
                name="Usuario 1",
                email="usuario1@example.com",
                hashed_password="test-only",
                is_active=True,
                created_at=now,
                updated_at=now,
            ),
            User(
                id=2,
                name="Usuario 2",
                email="usuario2@example.com",
                hashed_password="test-only",
                is_active=True,
                created_at=now,
                updated_at=now,
            ),
        ])

        db.commit()

    def override_get_db():
        with TestingSessionLocal() as db:
            yield db

    app.dependency_overrides[get_db] = override_get_db

    headers1 = {
        "Authorization": (
            f"Bearer {create_access_token('1')}"
        )
    }

    headers2 = {
        "Authorization": (
            f"Bearer {create_access_token('2')}"
        )
    }

    try:
        with TestClient(app) as client:
            yield client, headers1, headers2

    finally:
        app.dependency_overrides.pop(get_db, None)
        Base.metadata.drop_all(bind=engine)
        engine.dispose()
        get_settings.cache_clear()


def create_project(client, headers, **overrides):

    payload = {
        "name": "Projeto de teste",
        "description": "Teste automatizado",
        "color": "#7856E8",
        "status": "planning",
        **overrides,
    }

    response = client.post(
        f"{PROJECTS}/",
        headers=headers,
        json=payload,
    )

    assert response.status_code == 201, response.text

    return response.json()


def create_task(client, headers, **overrides):

    payload = {
        "title": "Tarefa de teste",
        "status": "pending",
        **overrides,
    }

    response = client.post(
        f"{TASKS}/",
        headers=headers,
        json=payload,
    )

    assert response.status_code == 201, response.text

    return response.json()


def test_create_project(environment):

    client, headers, _ = environment

    project = create_project(client, headers)

    assert project["name"] == "Projeto de teste"
    assert project["status"] == "planning"
    assert project["color"] == "#7856E8"
    assert project["total_tasks"] == 0
    assert project["completed_tasks"] == 0
    assert project["progress"] == 0


def test_list_projects(environment):

    client, headers, _ = environment

    project = create_project(client, headers)

    response = client.get(
        f"{PROJECTS}/",
        headers=headers,
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["id"] == project["id"]


def test_get_project(environment):

    client, headers, _ = environment

    project = create_project(client, headers)

    response = client.get(
        f"{PROJECTS}/{project['id']}",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["id"] == project["id"]


def test_update_project(environment):

    client, headers, _ = environment

    project = create_project(client, headers)

    response = client.patch(
        f"{PROJECTS}/{project['id']}",
        headers=headers,
        json={
            "name": "Projeto atualizado",
            "status": "in_progress",
            "due_date": "2027-01-31",
        },
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Projeto atualizado"
    assert response.json()["status"] == "in_progress"
    assert response.json()["due_date"] == "2027-01-31"


def test_clear_project_due_date(environment):

    client, headers, _ = environment

    project = create_project(
        client,
        headers,
        due_date="2027-01-31",
    )

    response = client.patch(
        f"{PROJECTS}/{project['id']}",
        headers=headers,
        json={"due_date": None},
    )

    assert response.status_code == 200
    assert response.json()["due_date"] is None


def test_delete_empty_project(environment):

    client, headers, _ = environment

    project = create_project(client, headers)

    response = client.delete(
        f"{PROJECTS}/{project['id']}",
        headers=headers,
    )

    assert response.status_code == 204

    response = client.get(
        f"{PROJECTS}/{project['id']}",
        headers=headers,
    )

    assert response.status_code == 404


def test_project_not_found(environment):

    client, headers, _ = environment

    response = client.get(
        f"{PROJECTS}/999999",
        headers=headers,
    )

    assert response.status_code == 404


def test_projects_require_authentication(environment):

    client, _, _ = environment

    response = client.get(f"{PROJECTS}/")

    assert response.status_code == 401


def test_other_user_cannot_list_projects(environment):

    client, headers1, headers2 = environment

    create_project(client, headers1)

    response = client.get(
        f"{PROJECTS}/",
        headers=headers2,
    )

    assert response.status_code == 200
    assert response.json() == []


def test_other_user_cannot_read_project(environment):

    client, headers1, headers2 = environment

    project = create_project(client, headers1)

    response = client.get(
        f"{PROJECTS}/{project['id']}",
        headers=headers2,
    )

    assert response.status_code == 404


def test_other_user_cannot_update_project(environment):

    client, headers1, headers2 = environment

    project = create_project(client, headers1)

    response = client.patch(
        f"{PROJECTS}/{project['id']}",
        headers=headers2,
        json={"name": "Alteracao indevida"},
    )

    assert response.status_code == 404

    original = client.get(
        f"{PROJECTS}/{project['id']}",
        headers=headers1,
    )

    assert original.status_code == 200
    assert original.json()["name"] == project["name"]


def test_other_user_cannot_delete_project(environment):

    client, headers1, headers2 = environment

    project = create_project(client, headers1)

    response = client.delete(
        f"{PROJECTS}/{project['id']}",
        headers=headers2,
    )

    assert response.status_code == 404

    original = client.get(
        f"{PROJECTS}/{project['id']}",
        headers=headers1,
    )

    assert original.status_code == 200


def test_project_owner_cannot_be_forged(environment):

    client, headers1, headers2 = environment

    project = create_project(
        client,
        headers1,
        owner_id=2,
    )

    owner = client.get(
        f"{PROJECTS}/{project['id']}",
        headers=headers1,
    )

    other = client.get(
        f"{PROJECTS}/{project['id']}",
        headers=headers2,
    )

    assert owner.status_code == 200
    assert other.status_code == 404


@pytest.mark.parametrize(
    "payload",
    [
        {"name": ""},
        {"name": "   "},
        {"name": "x" * 101},
        {"name": "Projeto", "color": "purple"},
        {"name": "Projeto", "status": "invalid"},
        {"name": "Projeto", "due_date": "invalid"},
    ],
)
def test_invalid_project_data(environment, payload):

    client, headers, _ = environment

    response = client.post(
        f"{PROJECTS}/",
        headers=headers,
        json=payload,
    )

    assert response.status_code == 422


@pytest.mark.parametrize(
    "field",
    ["name", "description", "color", "status"],
)
def test_required_fields_cannot_be_null(environment, field):

    client, headers, _ = environment

    project = create_project(client, headers)

    response = client.patch(
        f"{PROJECTS}/{project['id']}",
        headers=headers,
        json={field: None},
    )

    assert response.status_code == 422


def test_create_task_with_project(environment):

    client, headers, _ = environment

    project = create_project(client, headers)

    task = create_task(
        client,
        headers,
        project_id=project["id"],
    )

    assert task["project_id"] == project["id"]


def test_project_progress(environment):

    client, headers, _ = environment

    project = create_project(client, headers)

    for task_status in [
        "pending",
        "in_progress",
        "completed",
    ]:
        create_task(
            client,
            headers,
            project_id=project["id"],
            status=task_status,
        )

    response = client.get(
        f"{PROJECTS}/{project['id']}",
        headers=headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total_tasks"] == 3
    assert data["completed_tasks"] == 1
    assert data["progress"] == 33


def test_progress_updates_when_task_completed(environment):

    client, headers, _ = environment

    project = create_project(client, headers)

    task = create_task(
        client,
        headers,
        project_id=project["id"],
    )

    response = client.patch(
        f"{TASKS}/{task['id']}",
        headers=headers,
        json={"status": "completed"},
    )

    assert response.status_code == 200

    response = client.get(
        f"{PROJECTS}/{project['id']}",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["progress"] == 100


def test_detach_task_from_project(environment):

    client, headers, _ = environment

    project = create_project(client, headers)

    task = create_task(
        client,
        headers,
        project_id=project["id"],
    )

    response = client.patch(
        f"{TASKS}/{task['id']}",
        headers=headers,
        json={"project_id": None},
    )

    assert response.status_code == 200
    assert response.json()["project_id"] is None

    response = client.get(
        f"{PROJECTS}/{project['id']}",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["total_tasks"] == 0
    assert response.json()["progress"] == 0


def test_cannot_delete_project_with_tasks(environment):

    client, headers, _ = environment

    project = create_project(client, headers)

    create_task(
        client,
        headers,
        project_id=project["id"],
    )

    response = client.delete(
        f"{PROJECTS}/{project['id']}",
        headers=headers,
    )

    assert response.status_code == 409

    original = client.get(
        f"{PROJECTS}/{project['id']}",
        headers=headers,
    )

    assert original.status_code == 200
    assert original.json()["total_tasks"] == 1


def test_cannot_create_task_in_foreign_project(environment):

    client, headers1, headers2 = environment

    project = create_project(client, headers1)

    response = client.post(
        f"{TASKS}/",
        headers=headers2,
        json={
            "title": "Associacao indevida",
            "project_id": project["id"],
        },
    )

    assert response.status_code == 404


def test_cannot_move_task_to_foreign_project(environment):

    client, headers1, headers2 = environment

    project = create_project(client, headers1)
    task = create_task(client, headers2)

    response = client.patch(
        f"{TASKS}/{task['id']}",
        headers=headers2,
        json={"project_id": project["id"]},
    )

    assert response.status_code == 404

    original = client.get(
        f"{TASKS}/{task['id']}",
        headers=headers2,
    )

    assert original.status_code == 200
    assert original.json()["project_id"] is None


def test_cannot_link_nonexistent_project(environment):

    client, headers, _ = environment

    response = client.post(
        f"{TASKS}/",
        headers=headers,
        json={
            "title": "Projeto inexistente",
            "project_id": 999999,
        },
    )

    assert response.status_code == 404


def test_progress_updates_when_task_deleted(environment):

    client, headers, _ = environment

    project = create_project(client, headers)

    task = create_task(
        client,
        headers,
        project_id=project["id"],
        status="completed",
    )

    response = client.delete(
        f"{TASKS}/{task['id']}",
        headers=headers,
    )

    assert response.status_code == 204

    response = client.get(
        f"{PROJECTS}/{project['id']}",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["total_tasks"] == 0
    assert response.json()["completed_tasks"] == 0
    assert response.json()["progress"] == 0
