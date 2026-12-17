from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.models.user import User


class UserRepository:

    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, user_id: int) -> User | None:
        return self.db.get(User, user_id)

    def get_by_email(self, email: str) -> User | None:
        statement = select(User).where(
            User.email == email.lower()
        )

        return self.db.scalar(statement)

    def create(
        self,
        name: str,
        email: str,
        hashed_password: str,
    ) -> User:

        user = User(
            name=name,
            email=email.lower(),
            hashed_password=hashed_password,
            is_active=True,
        )

        try:
            self.db.add(user)
            self.db.commit()
            self.db.refresh(user)

            return user

        except Exception:
            self.db.rollback()
            raise