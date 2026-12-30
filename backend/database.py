import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# Use the Render database URL if it exists, otherwise use the local one
DATABASE_URL = os.environ.get(
    "DATABASE_URL",
    "postgresql+psycopg://iasloveyadav@localhost:5432/nagarsathi",
)

# Render gives URLs starting with "postgresql://" or "postgres://".
# SQLAlchemy needs "postgresql+psycopg://" because you use the psycopg driver.
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+psycopg://", 1)
elif DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg://", 1)

engine = create_engine(DATABASE_URL)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
