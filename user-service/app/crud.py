import bcrypt
from sqlalchemy.orm import Session
from . import models


def find_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()


def find_by_id(db: Session, user_id: int):
    return db.query(models.User).filter(models.User.id == user_id).first()


def get_all_users(db: Session):
    return db.query(models.User).order_by(models.User.created_at.desc()).all()


def create_user(db: Session, name: str, email: str, password: str, role: str = "customer"):
    hashed = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt(rounds=10)).decode("utf-8")
    from datetime import datetime, timezone
    user = models.User(
        name=name,
        email=email,
        password=hashed,
        role=role,
        created_at=datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S"),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))


def get_customer_count(db: Session) -> int:
    return db.query(models.User).filter(models.User.role == "customer").count()
