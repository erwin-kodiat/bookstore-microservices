import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from .database import engine, Base, SessionLocal
from . import crud, models
from .routers import users

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def seed_users():
    db = SessionLocal()
    try:
        existing = db.query(models.User).first()
        if existing:
            logger.info("Users already seeded, skipping")
            return
        crud.create_user(db, "Admin User", "admin@bookstore.com", "admin123", role="admin")
        crud.create_user(db, "Jane Reader", "jane@example.com", "password", role="customer")
        logger.info("Seeded 2 users successfully")
    except Exception as e:
        logger.error(f"Seed error: {e}")
        db.rollback()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: create tables then seed
    Base.metadata.create_all(bind=engine)
    seed_users()
    yield
    # Shutdown (nothing to clean up)


app = FastAPI(title="User Service", lifespan=lifespan)

app.include_router(users.router)
