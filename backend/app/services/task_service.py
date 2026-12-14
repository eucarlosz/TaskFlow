from backend.app.repositories.task_repository import TaskRepository
from backend.app.repositories.postgres_task_repository import (
    PostgresTaskRepository,
)
from backend.app.schemas.task import (
    TaskCreate,
    TaskResponse,
    TaskUpdate,
)


class TaskNotFoundError(Exception):

    def __init__(self, task_id: int):
        self.task_id = task_id
        super().__init__(
            f"Tarefa {task_id} não encontrada."
        )


class TaskService:

    def __init__(
        self,
        repository: TaskRepository | PostgresTaskRepository,
    ):
        self.repository = repository

    def list_tasks(self) -> list[TaskResponse]:
        return self.repository.get_all()

    def get_task(self, task_id: int) -> TaskResponse:
        task = self.repository.get_by_id(task_id)

        if task is None:
            raise TaskNotFoundError(task_id)

        return task

    def create_task(self, data: TaskCreate) -> TaskResponse:
        return self.repository.create(data)

    def update_task(
        self,
        task_id: int,
        data: TaskUpdate,
    ) -> TaskResponse:

        task = self.repository.update(task_id, data)

        if task is None:
            raise TaskNotFoundError(task_id)

        return task

    def delete_task(self, task_id: int) -> None:
        deleted = self.repository.delete(task_id)

        if not deleted:
            raise TaskNotFoundError(task_id)