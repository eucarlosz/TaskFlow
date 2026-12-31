from typing import Annotated

from fastapi import Depends, HTTPException, status

from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials,
)

from sqlalchemy.orm import Session

from backend.app.core.security import decode_access_token
from backend.app.db.session import get_db
from backend.app.models.user import User

from backend.app.repositories.postgres_task_repository import (
    PostgresTaskRepository,
)

from backend.app.repositories.user_repository import (
    UserRepository,
)

from backend.app.services.task_service import TaskService
from backend.app.services.auth_service import AuthService


bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: Annotated[
        HTTPAuthorizationCredentials | None,
        Depends(bearer_scheme),
    ],
    db: Annotated[Session, Depends(get_db)],
) -> User:

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Credenciais de autenticação inválidas.",
        headers={"WWW-Authenticate": "Bearer"},
    )

    if credentials is None:
        raise credentials_exception

    subject = decode_access_token(
        credentials.credentials
    )

    if subject is None:
        raise credentials_exception

    try:
        user_id = int(subject)

    except (ValueError, TypeError):
        raise credentials_exception

    if not 1 <= user_id <= 2147483647:
        raise credentials_exception

    repository = UserRepository(db)

    user = repository.get_by_id(user_id)

    if user is None or not user.is_active:
        raise credentials_exception

    return user


def get_task_service(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[
        User,
        Depends(get_current_user),
    ],
) -> TaskService:

    repository = PostgresTaskRepository(
        db=db,
        owner_id=current_user.id,
    )

    return TaskService(repository)


def get_auth_service(
    db: Annotated[Session, Depends(get_db)],
) -> AuthService:

    repository = UserRepository(db)

    return AuthService(repository)

from backend.app.repositories.project_repository import (
    ProjectRepository,
)

from backend.app.services.project_service import (
    ProjectService,
)


def get_project_service(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[
        User,
        Depends(get_current_user),
    ],
) -> ProjectService:

    repository = ProjectRepository(
        db=db,
        owner_id=current_user.id,
    )

    return ProjectService(repository)
