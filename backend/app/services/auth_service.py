from sqlalchemy.exc import IntegrityError

from backend.app.core.config import get_settings

from backend.app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
)

from backend.app.repositories.user_repository import UserRepository

from backend.app.schemas.user import (
    UserCreate,
    UserResponse,
    UserLogin,
    TokenResponse,
)


class EmailAlreadyExistsError(Exception):
    pass


class InvalidCredentialsError(Exception):
    pass


DUMMY_PASSWORD_HASH = hash_password(
    "taskflow-dummy-password-not-for-login"
)


class AuthService:

    def __init__(self, repository: UserRepository):
        self.repository = repository

    def register(self, data: UserCreate) -> UserResponse:

        email = str(data.email).lower()

        existing_user = self.repository.get_by_email(email)

        if existing_user is not None:
            raise EmailAlreadyExistsError(
                "Este e-mail já está cadastrado."
            )

        hashed_password = hash_password(data.password)

        try:
            user = self.repository.create(
                name=data.name,
                email=email,
                hashed_password=hashed_password,
            )

        except IntegrityError as error:
            if getattr(error.orig, "sqlstate", None) == "23505":
                raise EmailAlreadyExistsError(
                    "Este e-mail já está cadastrado."
                ) from error

            raise

        return UserResponse.model_validate(user)

    def login(self, data: UserLogin) -> TokenResponse:

        email = str(data.email).lower()

        user = self.repository.get_by_email(email)

        stored_hash = (
            user.hashed_password
            if user is not None
            else DUMMY_PASSWORD_HASH
        )

        password_valid = verify_password(
            data.password,
            stored_hash,
        )

        if (
            user is None
            or not password_valid
            or not user.is_active
        ):
            raise InvalidCredentialsError(
                "E-mail ou senha inválidos."
            )

        settings = get_settings()

        access_token = create_access_token(
            subject=str(user.id)
        )

        return TokenResponse(
            access_token=access_token,
            token_type="bearer",
            expires_in=(
                settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60
            ),
        )