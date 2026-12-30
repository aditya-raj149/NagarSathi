# NagarSathi
### GeoAI-Powered Urban Intelligence & Smart Civic Infrastructure Platform

NagarSathi is a smart civic infrastructure platform designed to help identify, monitor, and analyze urban civic issues in Ghaziabad, Uttar Pradesh.

It combines a citizen complaint portal, an administrative dashboard, and GIS-based spatial analysis to help municipal teams understand recurring problems and prioritize field inspections.

## Key Features

- **Citizen Complaint Management:** Submit and track civic complaints.
- **Automatic Category Suggestions:** Suggests complaint categories using keyword-based rules.
- **Priority Classification:** Assigns complaint priority based on issue descriptions and predefined rules.
- **Duplicate Detection:** Identifies potentially similar complaints within 100 metres and a 7-day window.
- **GIS Intelligence:** Displays complaint locations and spatial patterns on an interactive map.
- **Hotspot Detection:** Uses DBSCAN clustering to identify areas with recurring complaints.
- **Department Assignment:** Assigns complaints to relevant municipal departments.
- **Complaint Status Management:** Supports complaint status updates.

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- MapLibre GL
- Recharts
- CSS

### Backend
- Python
- FastAPI
- SQLAlchemy
- Pydantic

### Database and GIS
- PostgreSQL
- PostGIS
- GeoAlchemy2

### Data Analysis
- Scikit-learn
- DBSCAN clustering

## Project Structure

```text
NagarSathi/
├── backend/
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── GhaziabadMap.tsx
│   │   └── App.css
│   ├── package.json
│   └── README.md
├── README.md
└── .gitignore
```

## Getting Started

### Prerequisites
- Python 3
- Node.js and npm
- PostgreSQL with PostGIS
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/itslove001/NagarSathi.git
cd NagarSathi
```

### 2. Start the Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload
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
| PATCH | `/api/v1/complaints/{id}/status` | Update complaint status |
 
## Pilot Location

**Ghaziabad, Uttar Pradesh, India**

The platform is designed as a pilot concept for smart civic infrastructure and urban issue management.

## Important Note

NagarSathi is a hackathon prototype. Demonstration data may be synthetic or manually entered. Category suggestions and priority classification currently use rule-based logic, while hotspot identification uses DBSCAN clustering.

The platform provides decision-support information. Municipal officials must verify complaints and recommendations before taking action.

## Project Vision

To make urban civic issue management more transparent, data-driven, and spatially intelligent through accessible technology.
