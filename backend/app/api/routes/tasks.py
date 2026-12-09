
from fastapi import APIRouter, HTTPException, Response, status

from backend.app.schemas.task import (
    TaskCreate,
    TaskUpdate,
    TaskResponse,
)
from backend.app.services.task_service import (
    task_service,
    TaskNotFoundError,
)


router = APIRouter(
    prefix="/tasks",
    tags=["Tasks"],
)


@router.get("/", response_model=list[TaskResponse])
def list_tasks():
    return task_service.list_tasks()


@router.get("/{task_id}", response_model=TaskResponse)
def get_task(task_id: int):
    try:
        return task_service.get_task(task_id)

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
def create_task(data: TaskCreate):
    return task_service.create_task(data)


@router.patch("/{task_id}", response_model=TaskResponse)
def update_task(task_id: int, data: TaskUpdate):
    try:
        return task_service.update_task(task_id, data)

    except TaskNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error


@router.delete(
    "/{task_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
)
def delete_task(task_id: int):
    try:
        task_service.delete_task(task_id)

        return Response(
            status_code=status.HTTP_204_NO_CONTENT
        )

    except TaskNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error
