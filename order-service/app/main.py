import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from .database import engine, Base
from .routers import orders

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: create tables
    from . import models  # ensure models are registered
    Base.metadata.create_all(bind=engine)
    logger.info("Order service database ready")
    yield


app = FastAPI(title="Order Service", lifespan=lifespan)

app.include_router(orders.router)
