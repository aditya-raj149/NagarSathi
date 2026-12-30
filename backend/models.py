
from sqlalchemy import Column, Integer, String, DateTime, Float, Text
from sqlalchemy.sql import func
from geoalchemy2 import Geometry

from database import Base


class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(Integer, primary_key=True, index=True)
    complaint_id = Column(String, unique=True, index=True)
    issue = Column(String, nullable=False)
    description = Column(String, nullable=False)
    area = Column(String, nullable=False)
    ward = Column(String)
    status = Column(String, default="Pending")
    assigned_department = Column(String, nullable=True)
    priority = Column(String, default="Medium")
    assigned_department = Column(String, nullable=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    photo_url = Column(String, nullable=True)
    location = Column(Geometry("POINT", srid=4326))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    photo_data = Column(Text, nullable=True)
