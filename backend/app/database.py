from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from .config import settings

# Initialize database connection engine
engine = create_engine(settings.DATABASE_URL)

# Configure session factory for transactions
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Declarative base class for models
Base = declarative_base()

# Request-lifecycle DB session dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

