from typing import Annotated

from fastapi import Depends
from sqlalchemy.orm import Session

from backend.app.db.session import get_db
from backend.app.repositories.postgres_task_repository import (
    PostgresTaskRepository,
)
from backend.app.services.task_service import TaskService


def get_task_service(
    db: Annotated[Session, Depends(get_db)],
) -> TaskService:

    repository = PostgresTaskRepository(db)

    return TaskService(repository)