from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from .. import crud, schemas
from ..database import get_db

router = APIRouter()


@router.get("/health")
def health():
    return {"status": "ok"}


@router.post("/users/register", response_model=schemas.UserOut, status_code=status.HTTP_201_CREATED)
def register(payload: schemas.UserCreate, db: Session = Depends(get_db)):
    existing = crud.find_by_email(db, payload.email)
    if existing:
        raise HTTPException(status_code=409, detail="Email already registered")
    if not payload.name.strip():
        raise HTTPException(status_code=422, detail="Name is required")
    if len(payload.password) < 6:
        raise HTTPException(status_code=422, detail="Password must be at least 6 characters")
    user = crud.create_user(db, payload.name.strip(), payload.email.lower().strip(), payload.password)
    return user


@router.post("/users/login", response_model=schemas.UserOut)
def login(payload: schemas.UserLogin, db: Session = Depends(get_db)):
    user = crud.find_by_email(db, payload.email.lower().strip())
    if not user or not crud.verify_password(payload.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return user


@router.get("/users/stats", response_model=schemas.UserStats)
def get_stats(db: Session = Depends(get_db)):
    return {"customer_count": crud.get_customer_count(db)}


@router.get("/users/{user_id}", response_model=schemas.UserOut)
def get_user(user_id: int, db: Session = Depends(get_db)):
    user = crud.find_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.get("/users", response_model=list[schemas.UserOut])
def get_all_users(db: Session = Depends(get_db)):
    return crud.get_all_users(db)
