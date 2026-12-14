from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.models.task import Task
from backend.app.schemas.task import (
    TaskCreate,
    TaskResponse,
    TaskUpdate,
)


class PostgresTaskRepository:

    def __init__(self, db: Session):
        self.db = db

    def get_all(self) -> list[TaskResponse]:
        statement = select(Task).order_by(Task.id)

        tasks = self.db.scalars(statement).all()

        return [
            TaskResponse.model_validate(task)
            for task in tasks
        ]

    def get_by_id(
        self,
        task_id: int,
    ) -> TaskResponse | None:

        task = self.db.get(Task, task_id)

        if task is None:
            return None

        return TaskResponse.model_validate(task)

    def create(
        self,
        data: TaskCreate,
    ) -> TaskResponse:

        task = Task(**data.model_dump())

        try:
            self.db.add(task)
            self.db.commit()
            self.db.refresh(task)

            return TaskResponse.model_validate(task)

        except Exception:
            self.db.rollback()
            raise

    def update(
        self,
        task_id: int,
        data: TaskUpdate,
    ) -> TaskResponse | None:

        task = self.db.get(Task, task_id)

        if task is None:
            return None

        changes = data.model_dump(
            exclude_unset=True,
            exclude_none=True,
        )

        try:
            for field, value in changes.items():
                setattr(task, field, value)

            self.db.commit()
            self.db.refresh(task)

            return TaskResponse.model_validate(task)

        except Exception:
            self.db.rollback()
            raise

    def delete(self, task_id: int) -> bool:

        task = self.db.get(Task, task_id)

        if task is None:
            return False

        try:
            self.db.delete(task)
            self.db.commit()

            return True

        except Exception:
            self.db.rollback()
            raise