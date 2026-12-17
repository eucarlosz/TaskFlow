from datetime import datetime, timedelta, timezone

import jwt
import pytest

from backend.app.core.config import get_settings

from backend.app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    decode_access_token,
    get_jwt_secret,
)


@pytest.fixture(autouse=True)
def security_settings(monkeypatch):
    monkeypatch.setenv(
        "JWT_SECRET_KEY",
        "taskflow-security-test-secret-key-2026",
    )

    monkeypatch.setenv(
        "JWT_ALGORITHM",
        "HS256",
    )

    monkeypatch.setenv(
        "ACCESS_TOKEN_EXPIRE_MINUTES",
        "30",
    )

    get_settings.cache_clear()

    try:
        yield
    finally:
        get_settings.cache_clear()


def test_password_hash():
    password = "TaskFlowTeste123"

    hashed = hash_password(password)

    assert hashed != password
    assert hashed.startswith("$argon2id$")


def test_correct_password():
    password = "TaskFlowTeste123"

    hashed = hash_password(password)

    assert verify_password(password, hashed) is True


def test_incorrect_password():
    hashed = hash_password("TaskFlowTeste123")

    assert verify_password(
        "senha-incorreta",
        hashed,
    ) is False


def test_password_hash_uses_random_salt():
    password = "TaskFlowTeste123"

    first_hash = hash_password(password)
    second_hash = hash_password(password)

    assert first_hash != second_hash


def test_create_access_token():
    token = create_access_token(subject="1")

    assert isinstance(token, str)
    assert len(token.split(".")) == 3


def test_decode_valid_token():
    token = create_access_token(subject="1")

    assert decode_access_token(token) == "1"


def test_invalid_token():
    assert decode_access_token(
        "token-invalido"
    ) is None


def test_expired_token():
    now = datetime.now(timezone.utc)

    payload = {
        "sub": "1",
        "iat": now - timedelta(hours=1),
        "exp": now - timedelta(minutes=1),
        "type": "access",
    }

    token = jwt.encode(
        payload,
        get_jwt_secret(),
        algorithm="HS256",
    )

    assert decode_access_token(token) is None


def test_token_with_invalid_signature():
    now = datetime.now(timezone.utc)

    payload = {
        "sub": "1",
        "iat": now,
        "exp": now + timedelta(minutes=30),
        "type": "access",
    }

    token = jwt.encode(
        payload,
        "incorrect-signature-test-key-2026",
        algorithm="HS256",
    )

    assert decode_access_token(token) is None


def test_invalid_token_type():
    now = datetime.now(timezone.utc)

    payload = {
        "sub": "1",
        "iat": now,
        "exp": now + timedelta(minutes=30),
        "type": "refresh",
    }

    token = jwt.encode(
        payload,
        get_jwt_secret(),
        algorithm="HS256",
    )

    assert decode_access_token(token) is None


def test_token_without_subject():
    now = datetime.now(timezone.utc)

    payload = {
        "iat": now,
        "exp": now + timedelta(minutes=30),
        "type": "access",
    }

    token = jwt.encode(
        payload,
        get_jwt_secret(),
        algorithm="HS256",
    )

    assert decode_access_token(token) is None


def test_token_expiration_time():
    token = create_access_token(subject="1")

    payload = jwt.decode(
        token,
        get_jwt_secret(),
        algorithms=["HS256"],
    )

    assert payload["exp"] - payload["iat"] == 1800