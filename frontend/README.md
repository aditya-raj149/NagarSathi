# NagarSathi
### GeoAI-Powered Urban Intelligence & Smart Civic Infrastructure Platform

**NagarSathi** is a smart civic infrastructure platform designed to help citizens report urban problems and help municipal authorities identify, monitor, and prioritize civic issues across Ghaziabad, Uttar Pradesh.

## Project Overview

NagarSathi combines GIS mapping, automated complaint classification, duplicate detection, hotspot analysis, and department assignment to support more efficient civic issue management.

## Key Features

- **Citizen Complaint Management:** Submit complaints with issue descriptions and geographical coordinates.
- **Automatic Issue Classification:** Suggests categories such as road damage, garbage accumulation, and waterlogging.
- **Priority Classification:** Assigns complaint priorities based on issue descriptions.
- **Duplicate Detection:** Identifies potentially similar complaints within a nearby geographical area.
- **GIS Intelligence:** Displays complaint locations on an interactive map.
- **Hotspot Analysis:** Uses DBSCAN clustering to identify geographical concentrations of complaints.
- **Department Assignment:** Assigns complaints to relevant municipal departments.
- **Live Dashboard:** Displays complaint statistics, statuses, and department-wise distribution.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Mapping | MapLibre GL, OpenStreetMap |
| Backend | Python, FastAPI |
| Database | PostgreSQL, PostGIS |
| ORM | SQLAlchemy, GeoAlchemy2 |
| Spatial Analysis | Scikit-learn, DBSCAN |

## Project Structure

```text
NagarSathi/
├── backend/
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   └── database.py
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── App.css
│   │   └── GhaziabadMap.tsx
│   └── package.json
│
└── README.md
```

## Getting Started

### Requirements
- Python 3
- Node.js and npm
- PostgreSQL with PostGIS
- Git

### 1. Clone the repository

```bash
git clone https://github.com/itslove001/NagarSathi.git
cd NagarSathi
```

### 2. Start the Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Configure your PostgreSQL database connection before starting the backend.

```bash
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Backend: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

### 3. Start the Frontend

Open another terminal:

```bash
cd NagarSathi/frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

## Main API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Backend health check |
| GET | `/api/v1/complaints` | Retrieve complaints |
| POST | `/api/v1/complaints` | Submit a complaint |
| GET | `/api/v1/hotspots` | Retrieve detected hotspots |
| PATCH | `/api/v1/complaints/{id}/assign` | Assign a department |

## Pilot Location

**Ghaziabad, Uttar Pradesh, India**

NagarSathi is developed as a hackathon MVP demonstrating how geospatial intelligence and automated analysis can support smarter civic infrastructure management.

## Important Note

This project is a prototype developed for demonstration purposes. Any synthetic or sample data should be treated as demonstration data, not verified municipal records. Automated classifications, priorities, and hotspot detections are decision-support suggestions and require human verification.

## Hackathon Project

**NagarSathi — Making Cities Smarter, One Complaint at a Time.**