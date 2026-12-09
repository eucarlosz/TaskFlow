
from datetime import datetime, timezone
from threading import Lock

from backend.app.schemas.task import (
    TaskCreate,
    TaskUpdate,
    TaskResponse,
)


class TaskRepository:

    def __init__(self):
        self._tasks: dict[int, TaskResponse] = {}
        self._next_id = 1
        self._lock = Lock()

    def get_all(self) -> list[TaskResponse]:
        with self._lock:
            return list(self._tasks.values())

    def get_by_id(self, task_id: int) -> TaskResponse | None:
        with self._lock:
            return self._tasks.get(task_id)

    def create(self, data: TaskCreate) -> TaskResponse:
        with self._lock:
            now = datetime.now(timezone.utc)

            task = TaskResponse(
                id=self._next_id,
                **data.model_dump(),
                created_at=now,
                updated_at=now,
            )

            self._tasks[task.id] = task
            self._next_id += 1

            return task

    def update(
        self,
        task_id: int,
        data: TaskUpdate,
    ) -> TaskResponse | None:

        with self._lock:
            task = self._tasks.get(task_id)

            if task is None:
                return None

            changes = data.model_dump(
                exclude_unset=True,
                exclude_none=True,
            )

            changes["updated_at"] = datetime.now(
                timezone.utc
            )

            updated_task = TaskResponse.model_validate(
                {**task.model_dump(), **changes}
            )

            self._tasks[task_id] = updated_task

            return updated_task

    def delete(self, task_id: int) -> bool:
        with self._lock:
            if task_id not in self._tasks:
                return False

            del self._tasks[task_id]

            return True


task_repository = TaskRepository()
