"""add owner to tasks

Revision ID: fd193bb52009
Revises: 6b09bf64ca14
Create Date: 2026-12-17 06:13:47.531616

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "fd193bb52009"

down_revision: Union[str, Sequence[str], None] = (
    "6b09bf64ca14"
)

branch_labels: Union[str, Sequence[str], None] = None

depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""

    op.add_column(
        "tasks",
        sa.Column(
            "owner_id",
            sa.Integer(),
            nullable=False,
        ),
    )

    op.create_index(
        op.f("ix_tasks_owner_id"),
        "tasks",
        ["owner_id"],
        unique=False,
    )

    op.create_foreign_key(
        "fk_tasks_owner_id_users",
        "tasks",
        "users",
        ["owner_id"],
        ["id"],
        ondelete="RESTRICT",
    )


def downgrade() -> None:
    """Downgrade schema."""

    op.drop_constraint(
        "fk_tasks_owner_id_users",
        "tasks",
        type_="foreignkey",
    )

    op.drop_index(
        op.f("ix_tasks_owner_id"),
        table_name="tasks",
    )

    op.drop_column(
        "tasks",
        "owner_id",
    )