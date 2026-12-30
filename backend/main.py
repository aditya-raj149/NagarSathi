
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session
from database import engine, get_db
from models import Complaint
from schemas import ComplaintCreate
from uuid import uuid4
from geoalchemy2 import WKTElement
from math import radians, sin, cos, sqrt, atan2
from datetime import datetime, timedelta, timezone
from sklearn.cluster import DBSCAN
import numpy as np


# Calculate distance between two geographical coordinates
def calculate_distance(lat1, lon1, lat2, lon2):
    earth_radius = 6371000

    lat1, lon1, lat2, lon2 = map(
        radians, [lat1, lon1, lat2, lon2]
    )

    dlat = lat2 - lat1
    dlon = lon2 - lon1

    a = (
        sin(dlat / 2) ** 2
        + cos(lat1) * cos(lat2) * sin(dlon / 2) ** 2
    )

    c = 2 * atan2(sqrt(a), sqrt(1 - a))

    return earth_radius * c


# Calculate automatic complaint priority
def calculate_priority(issue, description):
    text = f"{issue} {description}".lower()

    critical_keywords = [
        "emergency",
        "accident",
        "dangerous",
        "life threatening",
        "collapsed"
    ]

    high_keywords = [
        "severe",
        "major",
        "overflowing",
        "blocked drain",
        "deep pothole",
        "flooding"
    ]

    if any(word in text for word in critical_keywords):
        return "Critical"

    if any(word in text for word in high_keywords):
        return "High"

    if issue.lower() == "waterlogging":
        return "High"

    return "Medium"
# Detect geographic complaint hotspots using DBSCAN
def detect_hotspots(db):
    complaints = db.query(Complaint).all()

    if len(complaints) < 3:
        return []

    coordinates = np.radians([
        [c.latitude, c.longitude]
        for c in complaints
    ])

    earth_radius_km = 6371.0088
    epsilon = 0.5 / earth_radius_km

    clustering = DBSCAN(
        eps=epsilon,
        min_samples=3,
        metric="haversine"
    ).fit(coordinates)

    hotspots = {}

    for complaint, label in zip(complaints, clustering.labels_):
        if label == -1:
            continue

        if label not in hotspots:
            hotspots[label] = {
                "complaint_count": 0,
                "latitude": [],
                "longitude": [],
                "issues": []
            }

        hotspots[label]["complaint_count"] += 1
        hotspots[label]["latitude"].append(complaint.latitude)
        hotspots[label]["longitude"].append(complaint.longitude)
        hotspots[label]["issues"].append(complaint.issue)

    results = []

    for hotspot_id, data in hotspots.items():
        results.append({
            "hotspot_id": int(hotspot_id) + 1,
            "complaint_count": data["complaint_count"],
            "latitude": sum(data["latitude"]) / len(data["latitude"]),
            "longitude": sum(data["longitude"]) / len(data["longitude"]),
            "issues": list(set(data["issues"]))
        })

    return results
# Find similar complaints submitted within 100 metres in the last 7 days
def find_duplicate_complaint(db, issue, latitude, longitude):
    cutoff_date = datetime.now(timezone.utc) - timedelta(days=7)

    recent_complaints = db.query(Complaint).filter(
        Complaint.created_at >= cutoff_date,
        Complaint.issue == issue
    ).all()

    for complaint in recent_complaints:
        distance = calculate_distance(
            latitude,
            longitude,
            complaint.latitude,
            complaint.longitude
        )

        if distance <= 100:
            return {
                "is_duplicate": True,
                "duplicate_of": complaint.complaint_id,
                "distance_meters": round(distance, 2)
            }

    return {
        "is_duplicate": False,
        "duplicate_of": None,
        "distance_meters": None
    }


app = FastAPI(
    title="NagarSathi API",
    description="Smart Civic Infrastructure Platform for Ghaziabad",
    version="1.0.0"
)


# Allow the frontend to communicate with the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://nagar-sathi-tau.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
from database import Base, engine
Base.metadata.create_all(bind=engine)

@app.get("/")
def home():
    return {
        "message": "Welcome to NagarSathi API",
        "city": "Ghaziabad",
        "status": "Operational"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.get("/api/v1")
def api_info():
    return {
        "project": "NagarSathi",
        "city": "Ghaziabad",
        "version": "1.0.0",
        "status": "running"
    }


@app.get("/api/v1/complaints")
def get_complaints(db: Session = Depends(get_db)):
    records = db.query(Complaint).order_by(
        Complaint.created_at.desc()
    ).all()

    return [
        {
            "id": c.complaint_id,
            "issue": c.issue,
            "area": c.area,
            "ward": c.ward,
            "description": c.description,
            "photo_url": c.photo_url,
            "photo_data": c.photo_data,
            "status": c.status,
            "priority": c.priority,
            "assigned_department": c.assigned_department,
            "assigned_department": c.assigned_department,
            "latitude": c.latitude,
            "longitude": c.longitude
        }
        for c in records
    ]
@app.patch("/api/v1/complaints/{complaint_id}/status")
def update_complaint_status(
    complaint_id: str,
    status: str,
    db: Session = Depends(get_db)
):
    allowed_statuses = ["Pending", "In Progress", "Resolved"]

    if status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid status"
        )

    complaint = db.query(Complaint).filter(
        Complaint.complaint_id == complaint_id
    ).first()

    if not complaint:
        raise HTTPException(
            status_code=404,
            detail="Complaint not found"
        )

    complaint.status = status
    db.commit()
    db.refresh(complaint)

    return {
        "message": "Complaint status updated successfully",
        "complaint_id": complaint.complaint_id,
        "status": complaint.status
    }
@app.get("/api/v1/hotspots")
def get_hotspots(db: Session = Depends(get_db)):
    return detect_hotspots(db)

@app.patch("/api/v1/complaints/{complaint_id}/assign")
def assign_complaint_department(
    complaint_id: str,
    department: str,
    db: Session = Depends(get_db)
):
    allowed_departments = [
        "Road Maintenance Department",
        "Waste Management Department",
        "Drainage Department"
    ]

    if department not in allowed_departments:
        raise HTTPException(
            status_code=400,
            detail="Invalid department"
        )

    result = db.execute(
        text("""
            UPDATE complaints
            SET assigned_department = :department
            WHERE complaint_id = :complaint_id
            RETURNING complaint_id, assigned_department
        """),
        {
            "department": department,
            "complaint_id": complaint_id
        }
    ).mappings().first()

    if not result:
        raise HTTPException(
            status_code=404,
            detail="Complaint not found"
        )

    db.commit()

    return dict(result)
@app.get("/api/v1/db-check")
def database_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "connected",
            "database": "NagarSathi PostgreSQL"
        }

    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }


@app.post("/api/v1/complaints", status_code=201)
def create_complaint(
    payload: ComplaintCreate,
    db: Session = Depends(get_db)
):
    # Check whether a similar complaint already exists
    duplicate_check = find_duplicate_complaint(
        db,
        payload.issue,
        payload.latitude,
        payload.longitude
    )

    # Create and save the new complaint
    priority = calculate_priority(payload.issue, payload.description)
    complaint = Complaint(
        complaint_id=f"NGZ-{uuid4().hex[:6].upper()}",
        issue=payload.issue,
        description=payload.description,
        photo_data=payload.photo_data,
        area=payload.area,
        ward=payload.ward,
        status="Pending",
        priority=priority,
        latitude=payload.latitude,
        longitude=payload.longitude,
        location=WKTElement(
            f"POINT({payload.longitude} {payload.latitude})",
            srid=4326
        )
    )

    db.add(complaint)
    db.commit()
    db.refresh(complaint)

    return {
        "id": complaint.complaint_id,
        "issue": complaint.issue,
        "area": complaint.area,
        "ward": complaint.ward,
        "status": complaint.status,
        "priority": complaint.priority,
        "latitude": complaint.latitude,
        "longitude": complaint.longitude,
        "duplicate_warning": duplicate_check["is_duplicate"],
        "duplicate_of": duplicate_check["duplicate_of"],
        "distance_meters": duplicate_check["distance_meters"]
    }
