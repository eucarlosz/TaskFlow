from datetime import datetime, timezone

import pytest

from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.core.config import get_settings
from backend.app.db.session import get_db
from backend.app.models.user import User

from backend.app.api.dependencies import (
    get_auth_service,
)

from backend.app.repositories.user_repository import (
    UserRepository,
)

from backend.app.services.auth_service import AuthService


class FakeUserRepository:

    def __init__(self):
        self.users = {}
        self.next_id = 1

    def get_by_id(self, user_id):
        return self.users.get(user_id)

    def get_by_email(self, email):
        return next(
            (
                user
                for user in self.users.values()
                if user.email == email.lower()
            ),
            None,
        )

    def create(self, name, email, hashed_password):
        now = datetime.now(timezone.utc)

        user = User(
            id=self.next_id,
            name=name,
            email=email.lower(),
            hashed_password=hashed_password,
            is_active=True,
            created_at=now,
            updated_at=now,
        )

        self.users[user.id] = user
        self.next_id += 1

        return user


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setenv(
        "JWT_SECRET_KEY",
        "taskflow-automated-test-secret-key-2026",
    )

    get_settings.cache_clear()

    repository = FakeUserRepository()
    service = AuthService(repository)

    app.dependency_overrides[get_auth_service] = (
        lambda: service
    )

    app.dependency_overrides[get_db] = lambda: None

    monkeypatch.setattr(
        UserRepository,
        "get_by_id",
        lambda self, user_id: repository.get_by_id(user_id),
    )

    try:
        with TestClient(app) as test_client:
            yield test_client

    finally:
        app.dependency_overrides.pop(
            get_auth_service, None
        )

        app.dependency_overrides.pop(
            get_db, None
        )

        get_settings.cache_clear()


@pytest.fixture
def user_data():
    return {
        "name": "Carlos Teste",
        "email": "carlos@example.com",
        "password": "TaskFlowTeste123",
    }


def test_register_user(client, user_data):
    response = client.post(
        "/api/v1/auth/register",
        json=user_data,
    )

    assert response.status_code == 201

    data = response.json()

    assert data["name"] == user_data["name"]
    assert data["email"] == user_data["email"]
    assert data["is_active"] is True
    assert "password" not in data
    assert "hashed_password" not in data


def test_duplicate_email(client, user_data):
    client.post(
        "/api/v1/auth/register",
        json=user_data,
    )

    response = client.post(
        "/api/v1/auth/register",
        json=user_data,
    )

    assert response.status_code == 409


def test_invalid_email(client, user_data):
    user_data["email"] = "email-invalido"

    response = client.post(
        "/api/v1/auth/register",
        json=user_data,
    )

    assert response.status_code == 422


def test_short_password(client, user_data):
    user_data["password"] = "123"

    response = client.post(
        "/api/v1/auth/register",
        json=user_data,
    )

    assert response.status_code == 422


def test_login_success(client, user_data):
    client.post(
        "/api/v1/auth/register",
        json=user_data,
    )

    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": user_data["email"],
            "password": user_data["password"],
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["access_token"]
    assert data["token_type"] == "bearer"
    assert data["expires_in"] > 0


def test_login_wrong_password(client, user_data):
    client.post(
        "/api/v1/auth/register",
        json=user_data,
    )

    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": user_data["email"],
            "password": "senha-incorreta",
        },
    )

    assert response.status_code == 401


def test_login_nonexistent_user(client):
    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": "inexistente@example.com",
            "password": "SenhaTeste123",
        },
    )

    assert response.status_code == 401


def test_profile_authenticated(client, user_data):
    client.post(
        "/api/v1/auth/register",
        json=user_data,
    )

    login = client.post(
        "/api/v1/auth/login",
        json={
            "email": user_data["email"],
            "password": user_data["password"],
        },
    )

    assert login.status_code == 200

    token = login.json()["access_token"]

    response = client.get(
        "/api/v1/auth/me",
        headers={
            "Authorization": f"Bearer {token}",
        },
    )

    assert response.status_code == 200
    assert response.json()["email"] == user_data["email"]
    assert "hashed_password" not in response.json()


def test_profile_without_token(client):
    response = client.get(
        "/api/v1/auth/me"
    )

    assert response.status_code == 401


def test_profile_invalid_token(client):
    response = client.get(
        "/api/v1/auth/me",
        headers={
            "Authorization": "Bearer token-invalido",
        },
    )

    assert response.status_code == 401