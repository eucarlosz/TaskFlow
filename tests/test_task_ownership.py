from datetime import datetime, timezone

import pytest

from fastapi.testclient import TestClient

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.app.main import app
from backend.app.core.config import get_settings
from backend.app.core.security import create_access_token

from backend.app.db.base import Base
from backend.app.db.session import get_db

from backend.app.models.user import User
from backend.app.models.task import Task


@pytest.fixture
def environment(monkeypatch):

    monkeypatch.setenv(
        "JWT_SECRET_KEY",
        "taskflow-ownership-test-secret-key-2026",
    )

    get_settings.cache_clear()

    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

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


def create_task(client, headers):

    response = client.post(
        "/api/v1/tasks/",
        headers=headers,
        json={
            "title": "Tarefa privada",
            "description": "Teste de isolamento",
            "priority": "high",
            "status": "pending",
        },
    )

    assert response.status_code == 201

    return response.json()["id"]


def test_owner_can_list_tasks(environment):

    client, headers1, headers2 = environment

    task_id = create_task(client, headers1)

    response = client.get(
        "/api/v1/tasks/",
        headers=headers1,
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["id"] == task_id


def test_other_user_cannot_list_tasks(environment):

    client, headers1, headers2 = environment

    create_task(client, headers1)

    response = client.get(
        "/api/v1/tasks/",
        headers=headers2,
    )

    assert response.status_code == 200
    assert response.json() == []


def test_other_user_cannot_read_task(environment):

    client, headers1, headers2 = environment

    task_id = create_task(client, headers1)

    response = client.get(
        f"/api/v1/tasks/{task_id}",
        headers=headers2,
    )

    assert response.status_code == 404


def test_other_user_cannot_update_task(environment):

    client, headers1, headers2 = environment

    task_id = create_task(client, headers1)

    response = client.patch(
        f"/api/v1/tasks/{task_id}",
        headers=headers2,
        json={"status": "completed"},
    )

    assert response.status_code == 404

    original = client.get(
        f"/api/v1/tasks/{task_id}",
        headers=headers1,
    )

    assert original.status_code == 200
    assert original.json()["status"] == "pending"


def test_other_user_cannot_delete_task(environment):

    client, headers1, headers2 = environment

    task_id = create_task(client, headers1)

    response = client.delete(
        f"/api/v1/tasks/{task_id}",
        headers=headers2,
    )

    assert response.status_code == 404

    original = client.get(
        f"/api/v1/tasks/{task_id}",
        headers=headers1,
    )

    assert original.status_code == 200


def test_owner_can_update_task(environment):

    client, headers1, headers2 = environment

    task_id = create_task(client, headers1)

    response = client.patch(
        f"/api/v1/tasks/{task_id}",
        headers=headers1,
        json={"status": "completed"},
    )

    assert response.status_code == 200
    assert response.json()["status"] == "completed"


def test_owner_can_delete_task(environment):

    client, headers1, headers2 = environment

    task_id = create_task(client, headers1)

    response = client.delete(
        f"/api/v1/tasks/{task_id}",
        headers=headers1,
    )

    assert response.status_code == 204

    deleted = client.get(
        f"/api/v1/tasks/{task_id}",
        headers=headers1,
    )

    assert deleted.status_code == 404


def test_users_have_independent_tasks(environment):

    client, headers1, headers2 = environment

    task1 = create_task(client, headers1)
    task2 = create_task(client, headers2)

    response1 = client.get(
        "/api/v1/tasks/",
        headers=headers1,
    )

    response2 = client.get(
        "/api/v1/tasks/",
        headers=headers2,
    )

    assert response1.status_code == 200
    assert response2.status_code == 200

    assert len(response1.json()) == 1
    assert len(response2.json()) == 1

    assert response1.json()[0]["id"] == task1
    assert response2.json()[0]["id"] == task2

    assert task1 != task2


def test_owner_cannot_be_forged(environment):

    client, headers1, headers2 = environment

    response = client.post(
        "/api/v1/tasks/",
        headers=headers1,
        json={
            "title": "Teste de propriedade",
            "owner_id": 2,
        },
    )

    assert response.status_code == 201

    task_id = response.json()["id"]

    owner_response = client.get(
        f"/api/v1/tasks/{task_id}",
        headers=headers1,
    )

    other_response = client.get(
        f"/api/v1/tasks/{task_id}",
        headers=headers2,
    )

    assert owner_response.status_code == 200
    assert other_response.status_code == 404