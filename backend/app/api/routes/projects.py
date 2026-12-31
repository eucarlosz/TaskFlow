from typing import Annotated

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Path,
    Response,
    status,
)

from backend.app.api.dependencies import (
    get_current_user,
    get_project_service,
)

from backend.app.repositories.project_repository import (
    ProjectHasTasksError,
)

from backend.app.schemas.project import (
    ProjectCreate,
    ProjectResponse,
    ProjectUpdate,
)

from backend.app.services.project_service import (
    ProjectService,
    ProjectNotFoundError,
)


router = APIRouter(
    prefix="/projects",
    tags=["Projects"],
    dependencies=[Depends(get_current_user)],
)


ProjectServiceDependency = Annotated[
    ProjectService,
    Depends(get_project_service),
]

ProjectId = Annotated[
    int,
    Path(ge=1, le=2147483647),
]


@router.get(
    "/",
    response_model=list[ProjectResponse],
)
def list_projects(
    service: ProjectServiceDependency,
):
    return service.list_projects()


@router.get(
    "/{project_id}",
    response_model=ProjectResponse,
)
def get_project(
    project_id: ProjectId,
    service: ProjectServiceDependency,
):
    try:
        return service.get_project(project_id)

    except ProjectNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error


@router.post(
    "/",
    response_model=ProjectResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_project(
    data: ProjectCreate,
    service: ProjectServiceDependency,
):
    return service.create_project(data)


@router.patch(
    "/{project_id}",
    response_model=ProjectResponse,
)
def update_project(
    project_id: ProjectId,
    data: ProjectUpdate,
    service: ProjectServiceDependency,
):
    try:
        return service.update_project(
            project_id,
            data,
        )

    except ProjectNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error


@router.delete(
    "/{project_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
)
def delete_project(
    project_id: ProjectId,
    service: ProjectServiceDependency,
):
    try:
        service.delete_project(project_id)

        return Response(
            status_code=status.HTTP_204_NO_CONTENT
        )

    except ProjectNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error

    except ProjectHasTasksError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error
