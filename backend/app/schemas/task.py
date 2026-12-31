from datetime import date, datetime
from enum import Enum

from pydantic import BaseModel, ConfigDict, Field, model_validator


class TaskStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"


class TaskPriority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class TaskBase(BaseModel):
    model_config = ConfigDict(
        str_strip_whitespace=True,
    )

    title: str = Field(
        min_length=1,
        max_length=150,
    )

    description: str = Field(
        default="",
        max_length=2000,
    )

    priority: TaskPriority = TaskPriority.MEDIUM
    status: TaskStatus = TaskStatus.PENDING

    due_date: date | None = None

    project_id: int | None = Field(
        default=None,
        ge=1,
        le=2147483647,
    )


class TaskCreate(TaskBase):
    pass


class TaskUpdate(BaseModel):
    model_config = ConfigDict(
        str_strip_whitespace=True,
    )

    title: str | None = Field(
        default=None,
        min_length=1,
        max_length=150,
    )

    description: str | None = Field(
        default=None,
        max_length=2000,
    )

    priority: TaskPriority | None = None
    status: TaskStatus | None = None

    due_date: date | None = None

    project_id: int | None = Field(
        default=None,
        ge=1,
        le=2147483647,
    )

    @model_validator(mode="after")
    def validate_update(self):
        for field in ("title", "description", "priority", "status"):
            if field in self.model_fields_set:
                if getattr(self, field) is None:
                    raise ValueError(
                        f"{field} nao pode ser nulo."
                    )

        return self


class TaskResponse(TaskBase):
    model_config = ConfigDict(
        from_attributes=True,
        str_strip_whitespace=True,
    )

    id: int
    created_at: datetime
    updated_at: datetime
