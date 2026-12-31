from backend.app.repositories.project_repository import (
    ProjectRepository,
)

from backend.app.schemas.project import (
    ProjectCreate,
    ProjectUpdate,
    ProjectResponse,
)


class ProjectNotFoundError(Exception):

    def __init__(self, project_id: int):
        self.project_id = project_id

        super().__init__(
            f"Projeto {project_id} nao encontrado."
        )


class ProjectService:

    def __init__(self, repository: ProjectRepository):
        self.repository = repository

    def list_projects(self) -> list[ProjectResponse]:
        return self.repository.get_all()

    def get_project(self, project_id: int) -> ProjectResponse:
        project = self.repository.get_by_id(project_id)

        if project is None:
            raise ProjectNotFoundError(project_id)

        return project

    def create_project(
        self,
        data: ProjectCreate,
    ) -> ProjectResponse:

        return self.repository.create(data)

    def update_project(
        self,
        project_id: int,
        data: ProjectUpdate,
    ) -> ProjectResponse:

        project = self.repository.update(project_id, data)

        if project is None:
            raise ProjectNotFoundError(project_id)

        return project

    def delete_project(self, project_id: int) -> None:
        deleted = self.repository.delete(project_id)

        if not deleted:
            raise ProjectNotFoundError(project_id)
