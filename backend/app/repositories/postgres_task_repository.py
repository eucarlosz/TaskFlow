from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from backend.app.models.task import Task
from backend.app.models.project import Project

from backend.app.schemas.task import (
    TaskCreate,
    TaskResponse,
    TaskUpdate,
)


class InvalidTaskProjectError(Exception):
    pass


class PostgresTaskRepository:

    def __init__(self, db: Session, owner_id: int):
        self.db = db
        self.owner_id = owner_id

    def _find_task(self, task_id: int) -> Task | None:
        statement = select(Task).where(
            Task.id == task_id,
            Task.owner_id == self.owner_id,
        )

        return self.db.scalar(statement)

    def _validate_project(self, project_id: int | None):
        if project_id is None:
            return

        statement = select(Project.id).where(
            Project.id == project_id,
            Project.owner_id == self.owner_id,
        )

        if self.db.scalar(statement) is None:
            raise InvalidTaskProjectError(
                "Projeto inexistente ou indisponivel."
            )

    def get_all(self) -> list[TaskResponse]:
        statement = (
            select(Task)
            .where(Task.owner_id == self.owner_id)
            .order_by(Task.id)
        )

        tasks = self.db.scalars(statement).all()

        return [
            TaskResponse.model_validate(task)
            for task in tasks
        ]

    def get_by_id(self, task_id: int) -> TaskResponse | None:
        task = self._find_task(task_id)

        if task is None:
            return None

        return TaskResponse.model_validate(task)

    def create(self, data: TaskCreate) -> TaskResponse:
        try:
            self._validate_project(data.project_id)

            task = Task(
                **data.model_dump(),
                owner_id=self.owner_id,
            )

            self.db.add(task)
            self.db.commit()
            self.db.refresh(task)

            return TaskResponse.model_validate(task)

        except IntegrityError as error:
            self.db.rollback()

            if getattr(
                getattr(error.orig, "diag", None),
                "constraint_name",
                None,
            ) == "fk_tasks_project_owner":
                raise InvalidTaskProjectError(
                    "Projeto inexistente ou indisponivel."
                ) from error

            raise

        except Exception:
            self.db.rollback()
            raise

    def update(
        self,
        task_id: int,
        data: TaskUpdate,
    ) -> TaskResponse | None:

        task = self._find_task(task_id)

        if task is None:
            return None

        changes = data.model_dump(
            exclude_unset=True,
        )

        try:
            if "project_id" in changes:
                self._validate_project(
                    changes["project_id"]
                )

            for field, value in changes.items():
                setattr(task, field, value)

            self.db.commit()
            self.db.refresh(task)

            return TaskResponse.model_validate(task)

        except IntegrityError as error:
            self.db.rollback()

            if getattr(
                getattr(error.orig, "diag", None),
                "constraint_name",
                None,
            ) == "fk_tasks_project_owner":
                raise InvalidTaskProjectError(
                    "Projeto inexistente ou indisponivel."
                ) from error

            raise

        except Exception:
            self.db.rollback()
            raise

    def delete(self, task_id: int) -> bool:
        task = self._find_task(task_id)

        if task is None:
            return False

        try:
            self.db.delete(task)
            self.db.commit()

            return True

        except Exception:
            self.db.rollback()
            raise
