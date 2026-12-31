from typing import Annotated

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Response,
    status,
)

from backend.app.api.dependencies import (
    get_task_service,
    get_current_user,
)

from backend.app.repositories.postgres_task_repository import (
    InvalidTaskProjectError,
)

from backend.app.schemas.task import (
    TaskCreate,
    TaskResponse,
    TaskUpdate,
)

from backend.app.services.task_service import (
    TaskService,
    TaskNotFoundError,
)


router = APIRouter(
    prefix="/tasks",
    tags=["Tasks"],
    dependencies=[Depends(get_current_user)],
)


TaskServiceDependency = Annotated[
    TaskService,
    Depends(get_task_service),
]


@router.get(
    "/",
    response_model=list[TaskResponse],
)
def list_tasks(
    service: TaskServiceDependency,
):
    return service.list_tasks()


@router.get(
    "/{task_id}",
    response_model=TaskResponse,
)
def get_task(
    task_id: int,
    service: TaskServiceDependency,
):
    try:
        return service.get_task(task_id)

    except TaskNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error


@router.post(
    "/",
    response_model=TaskResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_task(
    data: TaskCreate,
    service: TaskServiceDependency,
):
    try:
        return service.create_task(data)

    except InvalidTaskProjectError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error


@router.patch(
    "/{task_id}",
    response_model=TaskResponse,
)
def update_task(
    task_id: int,
    data: TaskUpdate,
    service: TaskServiceDependency,
):
    try:
        return service.update_task(task_id, data)

    except (
        TaskNotFoundError,
        InvalidTaskProjectError,
    ) as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error


@router.delete(
    "/{task_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
)
def delete_task(
    task_id: int,
    service: TaskServiceDependency,
):
    try:
        service.delete_task(task_id)

        return Response(
            status_code=status.HTTP_204_NO_CONTENT
        )

    except TaskNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error
