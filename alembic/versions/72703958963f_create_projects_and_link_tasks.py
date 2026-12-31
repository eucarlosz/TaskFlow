"""create projects and link tasks

Revision ID: 72703958963f
Revises: fd193bb52009
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "72703958963f"
down_revision: Union[str, Sequence[str], None] = "fd193bb52009"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "projects",
        sa.Column(
            "id",
            sa.Integer(),
            autoincrement=True,
            nullable=False,
        ),
        sa.Column(
            "owner_id",
            sa.Integer(),
            nullable=False,
        ),
        sa.Column(
            "name",
            sa.String(length=100),
            nullable=False,
        ),
        sa.Column(
            "description",
            sa.Text(),
            nullable=False,
        ),
        sa.Column(
            "color",
            sa.String(length=7),
            nullable=False,
        ),
        sa.Column(
            "status",
            sa.Enum(
                "planning",
                "in_progress",
                "completed",
                "archived",
                name="project_status",
            ),
            nullable=False,
        ),
        sa.Column(
            "due_date",
            sa.Date(),
            nullable=True,
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(
            ["owner_id"],
            ["users.id"],
            name="fk_projects_owner_id_users",
            ondelete="RESTRICT",
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "id",
            "owner_id",
            name="uq_projects_id_owner_id",
        ),
    )

    op.create_index(
        op.f("ix_projects_owner_id"),
        "projects",
        ["owner_id"],
        unique=False,
    )

    op.add_column(
        "tasks",
        sa.Column(
            "project_id",
            sa.Integer(),
            nullable=True,
        ),
    )

    op.create_index(
        op.f("ix_tasks_project_id"),
        "tasks",
        ["project_id"],
        unique=False,
    )

    op.create_foreign_key(
        "fk_tasks_project_owner",
        "tasks",
        "projects",
        ["project_id", "owner_id"],
        ["id", "owner_id"],
        ondelete="RESTRICT",
    )


def downgrade() -> None:
    op.drop_constraint(
        "fk_tasks_project_owner",
        "tasks",
        type_="foreignkey",
    )

    op.drop_index(
        op.f("ix_tasks_project_id"),
        table_name="tasks",
    )

    op.drop_column("tasks", "project_id")

    op.drop_index(
        op.f("ix_projects_owner_id"),
        table_name="projects",
    )

    op.drop_table("projects")

    sa.Enum(
        name="project_status",
    ).drop(
        op.get_bind(),
        checkfirst=True,
    )
