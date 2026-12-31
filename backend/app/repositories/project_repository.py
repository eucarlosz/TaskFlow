from sqlalchemy import select, func
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from backend.app.models.project import Project
from backend.app.models.task import Task

from backend.app.schemas.project import (
    ProjectCreate,
    ProjectUpdate,
    ProjectResponse,
)

from backend.app.schemas.task import TaskStatus


class ProjectHasTasksError(Exception):
    pass


class ProjectRepository:

    def __init__(self, db: Session, owner_id: int):
        self.db = db
        self.owner_id = owner_id

    def _find_project(self, project_id: int) -> Project | None:
        statement = select(Project).where(
            Project.id == project_id,
            Project.owner_id == self.owner_id,
        )

        return self.db.scalar(statement)

    def _serialize(
        self,
        project: Project,
        total: int = 0,
        completed: int = 0,
    ) -> ProjectResponse:

        progress = round(completed / total * 100) if total else 0

        return ProjectResponse.model_validate(
            project
        ).model_copy(
            update={
                "total_tasks": total,
                "completed_tasks": completed,
                "progress": progress,
            }
        )

    def _statement(self):
        stats = (
            select(
                Task.project_id.label("project_id"),
                func.count(Task.id).label("total"),
                func.count(Task.id).filter(
                    Task.status == TaskStatus.COMPLETED
                ).label("completed"),
            )
            .where(
                Task.owner_id == self.owner_id,
                Task.project_id.is_not(None),
            )
            .group_by(Task.project_id)
            .subquery()
        )

        return (
            select(
                Project,
                func.coalesce(stats.c.total, 0),
                func.coalesce(stats.c.completed, 0),
            )
            .outerjoin(
                stats,
                Project.id == stats.c.project_id,
            )
            .where(Project.owner_id == self.owner_id)
        )

    def get_all(self) -> list[ProjectResponse]:
        statement = self._statement().order_by(
            Project.created_at.desc(),
            Project.id.desc(),
        )

        rows = self.db.execute(statement).all()

        return [
            self._serialize(project, total, completed)
            for project, total, completed in rows
        ]

    def get_by_id(
        self,
        project_id: int,
    ) -> ProjectResponse | None:

        statement = self._statement().where(
            Project.id == project_id
        )

        row = self.db.execute(statement).one_or_none()

        if row is None:
            return None

        return self._serialize(*row)

    def create(self, data: ProjectCreate) -> ProjectResponse:
        project = Project(
            **data.model_dump(),
            owner_id=self.owner_id,
        )

        try:
            self.db.add(project)
            self.db.flush()

            result = self._serialize(project)

            self.db.commit()

            return result

        except Exception:
            self.db.rollback()
            raise

    def update(
        self,
        project_id: int,
        data: ProjectUpdate,
    ) -> ProjectResponse | None:

        project = self._find_project(project_id)

        if project is None:
            return None

        changes = data.model_dump(
            exclude_unset=True,
        )

        try:
            for field, value in changes.items():
                setattr(project, field, value)

            self.db.flush()

            result = self.get_by_id(project_id)

            self.db.commit()

            return result

        except Exception:
            self.db.rollback()
            raise

    def delete(self, project_id: int) -> bool:
        project = self._find_project(project_id)

        if project is None:
            return False

        try:
            total = self.db.scalar(
                select(func.count(Task.id)).where(
                    Task.project_id == project_id,
                    Task.owner_id == self.owner_id,
                )
            )

            if total:
                raise ProjectHasTasksError(
                    "Desvincule as tarefas antes de excluir o projeto."
                )

            self.db.delete(project)
            self.db.commit()

            return True

        except IntegrityError as error:
            self.db.rollback()

            raise ProjectHasTasksError(
                "O projeto possui registros vinculados."
            ) from error

        except Exception:
            self.db.rollback()
            raise
