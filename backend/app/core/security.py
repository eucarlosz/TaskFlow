from datetime import datetime, timedelta, timezone

import jwt
from jwt.exceptions import InvalidTokenError
from pwdlib import PasswordHash

from backend.app.core.config import get_settings


password_hash = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return password_hash.hash(password)


def verify_password(
    plain_password: str,
    hashed_password: str,
) -> bool:
    return password_hash.verify(
        plain_password,
        hashed_password,
    )


def get_jwt_secret() -> str:
    settings = get_settings()

    if settings.JWT_SECRET_KEY is None:
        raise RuntimeError(
            "Chave secreta JWT não configurada."
        )

    secret = settings.JWT_SECRET_KEY.get_secret_value()

    if len(secret) < 32 or secret in {
        "your_secret_key_here",
        "COLE_SUA_CHAVE_GERADA_AQUI",
    }:
        raise RuntimeError(
            "Chave secreta JWT inválida."
        )

    return secret


def create_access_token(subject: str) -> str:
    settings = get_settings()

    now = datetime.now(timezone.utc)

    expiration = now + timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": str(subject),
        "iat": now,
        "exp": expiration,
        "type": "access",
    }

    return jwt.encode(
        payload,
        get_jwt_secret(),
        algorithm=settings.JWT_ALGORITHM,
    )


def decode_access_token(token: str) -> str | None:
    settings = get_settings()

    try:
        payload = jwt.decode(
            token,
            get_jwt_secret(),
            algorithms=[settings.JWT_ALGORITHM],
            options={
                "require": ["sub", "iat", "exp", "type"]
            },
        )

        if payload.get("type") != "access":
            return None

        subject = payload.get("sub")

        if not isinstance(subject, str) or not subject:
            return None

        return subject

    except InvalidTokenError:
        return None