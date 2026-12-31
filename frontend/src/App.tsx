import { Bell } from "lucide-react";
import { useState, useEffect } from 'react'
import './App.css'
import GhaziabadMap from './GhaziabadMap'
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts'
const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

function App() {
  const [activePage, setActivePage] = useState('Overview')
  const [filter, setFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [backendStatus, setBackendStatus] = useState('Checking...')
  const [complaints, setComplaints] = useState<any[]>([])
  const [hotspots, setHotspots] = useState<any[]>([])
  const [issue, setIssue] = useState('Road damage')
  const [description, setDescription] = useState("");
  const [language, setLanguage] = useState("en-IN");
const [isListening, setIsListening] = useState(false);

const startVoiceInput = () => {
  const SpeechRecognition =
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert("Voice input is not supported in this browser. Please use Chrome.");
    return;
  }

  setIsListening(true);
  const recognition = new SpeechRecognition();
  recognition.lang = language;
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onresult = (event: any) => {
  const result = event.results[event.resultIndex];

  if (result.isFinal) {
    const transcript = result[0].transcript.trim();

    setDescription((prev) =>
      prev ? prev + " " + transcript : transcript
    );
  }
};

  recognition.onerror = () => setIsListening(false);
  recognition.onend = () => setIsListening(false);

  recognition.start();
};
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const getSuggestedCategory = (text: string) => {
  const value = text.toLowerCase();
  

  if (
    ["pothole", "road", "crack", "broken road", "damaged road"].some(
      (word) => value.includes(word)
    )
  ) {
    return "Road damage";
  }

  if (
    ["garbage", "waste", "rubbish", "dustbin", "trash"].some(
      (word) => value.includes(word)
    )
  ) {
    return "Garbage accumulation";
  }

  if (
  [
    "waterlogging",
    "water logging",
    "water log",
    "flood",
    "flooding",
    "drain",
    "blocked drain",
    "sewage",
    "stagnant water",
    "water"
  ].some((word) => value.includes(word))
) {
  return "Waterlogging";
}

  return "";
};
useEffect(() => {
  const suggested = getSuggestedCategory(description);

  if (suggested) {
    setIssue(suggested);
  }
}, [description]);
  const [area, setArea] = useState('')
  const [ward, setWard] = useState('')
  const [latitude, setLatitude] = useState('28.6415')
  const [longitude, setLongitude] = useState('77.3715')
  const [submitMessage, setSubmitMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
     fetch(`${API_URL}/api/v1/complaints`)
      .then((response) => {
        if (!response.ok) throw new Error('Failed to fetch complaints')
        return response.json()
      })
      .then((data) => {
  console.log("Complaints received:", data);
  setComplaints(data);
})
      .catch((error) => console.error(error))
  }, [])
  useEffect(() => {
    fetch(`${API_URL}/api/v1/hotspots`)
      .then((response) => {
        if (!response.ok) throw new Error('Failed to fetch hotspots')
        return response.json()
      })
      .then((data) => setHotspots(data))
      .catch((error) => console.error('Hotspot fetch error:', error))
  }, [])
  useEffect(() => {
    fetch(`${API_URL}/health`)
      .then((response) => {
        if (!response.ok) throw new Error('Backend unavailable')
        return response.json()
      })
      .then((data) => {
        setBackendStatus(data.status === 'healthy' ? 'Connected' : 'Unavailable')
      })
      .catch(() => setBackendStatus('Disconnected'))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (
      !Number.isFinite(Number(latitude)) ||
      !Number.isFinite(Number(longitude)) ||
      Number(latitude) < -90 ||
      Number(latitude) > 90 ||
      Number(longitude) < -180 ||
      Number(longitude) > 180
    ) {
      setSubmitMessage('Please enter valid coordinates.')
      return
    }

    setSubmitMessage('Submitting...')
    setIsSubmitting(true)

    try {
      let photoData: string | null = null;

if (photo) {
  photoData = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Photo could not be read'));
    reader.readAsDataURL(photo);
  });
}
      const response = await fetch(
        `${API_URL}/api/v1/complaints`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            issue,
            description: description,
            photo_data: photoData,
            area,
            ward,
            latitude: Number(latitude),
            longitude: Number(longitude),
          }),
        }
      )

      if (!response.ok) {
        throw new Error('Submission failed')
      }

      const newComplaint = await response.json()

      setComplaints((previous) => [newComplaint, ...previous])
      setArea('')
      setWard('')

      if (newComplaint.duplicate_warning) {
        setSubmitMessage(
          `Warning: Similar complaint already exists! Reference ID: ${newComplaint.duplicate_of}. Distance: ${newComplaint.distance_meters} metres.`
        )
      } else {
        setSubmitMessage('Complaint submitted successfully!')
      }
    } catch {
      setSubmitMessage('Could not submit. Check the backend.')
    } finally {
      setIsSubmitting(false)
    }
  }
  const handleStatusChange = async (complaintId: string, status: string) => {
  try {
   
    const response = await fetch(
      `${API_URL}/api/v1/complaints/${encodeURIComponent(complaintId)}/status?status=${encodeURIComponent(status)}`,
      {
        method: 'PATCH',
      }
    )

    if (!response.ok) {
      throw new Error('Status update failed')
    }

    setComplaints((previous) =>
      previous.map((complaint) =>
        complaint.id === complaintId
          ? { ...complaint, status }
          : complaint
      )
    )

  } catch (error) {
    alert('Could not update complaint status.')
    console.error(error)
  }
}
const handleDepartmentChange = async (
  complaintId: string,
  department: string
) => {
  if (!department) return;

  try {
 
    const response = await fetch(
      `${API_URL}/api/v1/complaints/${encodeURIComponent(complaintId)}/assign?department=${encodeURIComponent(department)}`,
      { method: 'PATCH' }
    );

    if (!response.ok) {
      throw new Error('Department assignment failed');
    }

    setComplaints((previous) =>
      previous.map((complaint) =>
        complaint.id === complaintId
          ? { ...complaint, assigned_department: department }
          : complaint
      )
    );
  } catch (error) {
    alert('Could not assign department.');
    console.error(error);
  }
};
  const filteredComplaints = complaints.filter((item) => {
  const matchesStatus = filter === 'All' || item.status === filter
  const matchesPriority =
    priorityFilter === 'All' || item.priority === priorityFilter

  return matchesStatus && matchesPriority
})

  const menu = [
    { name: 'Overview', icon: '◫' },
    { name: 'Live Complaints', icon: '▤' },
    { name: 'GIS Intelligence', icon: '◎' },
    { name: 'Hotspot Analysis', icon: '⌖' },
    { name: 'Departments', icon: '▦' },
  ]

  const categoryData = [
  {
    name: 'Road Damage',
value: complaints.filter(c => c.issue === 'Road damage').length,
  },
  {
    name: 'Garbage accumulation',
    value: complaints.filter(c => c.issue === 'Garbage accumulation').length,
  },
  {
    name: 'Waterlogging',
    value: complaints.filter(c => c.issue === 'Waterlogging').length,
  },
]
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">N</div>
          <div>
            <h2>NagarSathi</h2>
            <span>URBAN INTELLIGENCE</span>
          </div>
        </div>

        <div className="city-label">WORKSPACE</div>

        <div className="city-selector">
          <span>📍</span>
          <div>
            <strong>Ghaziabad, UP</strong>
            <small>City administration</small>
          </div>
          <span className="chevron">⌄</span>
        </div>

        <div className="nav-label">MAIN MENU</div>

        <nav className="navigation">
          {menu.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${activePage === item.name ? 'active' : ''}`}
              onClick={() => setActivePage(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
              {item.name === 'Live Complaints' && (
                <span className="nav-count">{complaints.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-status">
            <span className="status-dot"></span>
            <div>
              <strong>Backend {backendStatus}</strong>
              <small>NagarSathi API · Port 8000</small>
            </div>
          </div>

          <div className="profile">
            <div className="avatar">AD</div>
            <div>
              <strong>Admin Dashboard</strong>
              <small>City Administrator</small>
            </div>
            <span>⋯</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> <strong>{activePage}</strong>
          </div>

          <div className="top-actions">
            <span className="today">
  ◷ &nbsp; {new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  })}
</span>
            <button className="notification" title="Notifications">
  <Bell size={19} strokeWidth={1.8} />
</button>
            <div className="top-avatar">AD</div>
          </div>
        </header>

        {activePage !== 'Overview' && (
          <section className="page-content">
            <div className="insight-banner">
              <div>
                <strong>NagarSathi Intelligence</strong>
                <p>Ghaziabad Smart Civic Infrastructure Platform</p>
              </div>
            </div>

            <div className="panel">
              <h2>{activePage}</h2>

              {activePage === 'Live Complaints' && (
                <div className="live-complaints-page">
                  <div className="live-summary-grid">
  <div className="live-summary-card total">
    <span>Total Complaints</span>
    <h3>{complaints.length}</h3>
    <small>All reported issues</small>
  </div>

  <div className="live-summary-card pending">
    <span>Pending</span>
    <h3>{complaints.filter(c => c.status === 'Pending').length}</h3>
    <small>Awaiting action</small>
  </div>

  <div className="live-summary-card progress">
    <span>In Progress</span>
    <h3>{complaints.filter(c => c.status === 'In Progress').length}</h3>
    <small>Currently being handled</small>
  </div>

  <div className="live-summary-card resolved">
    <span>Resolved</span>
    <h3>{complaints.filter(c => c.status === 'Resolved').length}</h3>
    <small>Successfully completed</small>
  </div>

                  </div>
<div className="complaint-workspace">
                  <div className="complaint-form">
                    <h3>Submit a New Complaint</h3>

                    <form onSubmit={handleSubmit}>
                      <label>Complaint Category</label>
                      <select
                        value={issue}
                        onChange={(e) => setIssue(e.target.value)}
                      >
                        <option value="Road damage">Road Damage</option>
                        <option value="Garbage accumulation">Garbage Accumulation</option>
                        <option value="Waterlogging">Waterlogging</option>
                      </select>

                      <label>Area</label>
                      <input
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        placeholder="Enter area name"
                        required
                      />
                      <label>Description</label>
                      <div style={{ display: "flex", gap: "10px", margin: "10px 0" }}>
  <select
    value={language}
    onChange={(e) => setLanguage(e.target.value)}
  >
    <option value="en-IN">English</option>
    <option value="hi-IN">Hindi</option>
  </select>

  <button
    type="button"
    onClick={startVoiceInput}
    disabled={isListening}
  >
    {isListening ? "Listening..." : "🎤 Speak"}
  </button>
</div>
<textarea
  value={description}
  onChange={(e) => {
  const text = e.target.value;
  setDescription(text);

  const suggestion = getSuggestedCategory(text);

  if (suggestion) {
    setIssue(suggestion);
  }
}}
  placeholder="Describe the problem. Example: A large pothole near the main market..."
  rows={3}
  required
/>
<label>Upload Photo Evidence</label>

<div className="photo-upload-options">
  <label className="photo-upload-btn">
    📷 Take Photo
    <input
      type="file"
      accept="image/*"
      capture="environment"
      hidden
      onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) {
          setPhoto(file);
          setPhotoPreview(URL.createObjectURL(file));
        }
      }}
    />
  </label>

  <label className="photo-upload-btn">
    🖼️ Choose from Gallery
    <input
      type="file"
      accept="image/*"
      hidden
      onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) {
          setPhoto(file);
          setPhotoPreview(URL.createObjectURL(file));
        }
      }}
    />
  </label>
</div>

{photoPreview && (
  <div className="photo-preview">
    <img src={photoPreview} alt="Complaint evidence" />
    <button
      type="button"
      onClick={() => {
        URL.revokeObjectURL(photoPreview);
        setPhoto(null);
        setPhotoPreview(null);
      }}
    >
      Remove Photo
    </button>
  </div>
)}
                      <label>Ward</label>
                      <input
                        value={ward}
                        onChange={(e) => setWard(e.target.value)}
                        placeholder="Example: Ward 42"
                      />

                      <label>Latitude</label>
                      <input
                        type="number"
                        step="any"
                        min="-90"
                        max="90"
                        value={latitude}
                        onChange={(e) => setLatitude(e.target.value)}
                        required
                      />

                      <label>Longitude</label>
                      <input
                        type="number"
                        step="any"
                        min="-180"
                        max="180"
                        value={longitude}
                        onChange={(e) => setLongitude(e.target.value)}
                        required
                      />

                      <button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'Submitting...' : 'Submit Complaint'}
                      </button>

                      <p className={`submit-message ${
                        submitMessage.includes('successfully') ? 'success' :
                        submitMessage.includes('Warning') ||
                        submitMessage.includes('failed') ||
                        submitMessage.includes('Could not') ||
                        submitMessage.includes('valid') ? 'error' : 'info'
                      }`}>
                        {submitMessage}
                      </p>
                    </form>
                  </div>

                  <div className="complaint-list">
                    <div className="filter-area">
  <label>Filter by Priority: </label>
  <select
    value={priorityFilter}
    onChange={(e) => setPriorityFilter(e.target.value)}
  >
    <option value="All">All Priorities</option>
    <option value="Critical">Critical</option>
    <option value="High">High</option>
    <option value="Medium">Medium</option>
    <option value="Low">Low</option>
  </select>
</div>
                    <h3>Complaint Records</h3>

                    {filteredComplaints.map((complaint) => (
                      <div className="complaint-card" key={complaint.id}>
                        <h4>{complaint.id} — {complaint.issue}</h4>
                        <p>Area: {complaint.area} | {complaint.ward}</p>
                        {complaint.description && (
  <p>Description: {complaint.description}</p>
)}

{complaint.photo_data ? (
  <img
    src={complaint.photo_data}
    alt="Complaint"
    style={{
      width: "180px",
      height: "130px",
      objectFit: "cover",
      borderRadius: "10px",
      marginTop: "10px"
    }}
  />
) : (
  <div
    style={{
      width: "180px",
      height: "130px",
      marginTop: "10px",
      borderRadius: "10px",
      backgroundColor: "#f1f5f9",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "#64748b",
      fontSize: "13px"
    }}
  >
    No photo attached
  </div>
)}
                        <p>Status: {complaint.status}</p>
                        <p className={`priority-badge priority-${complaint.priority?.toLowerCase()}`}>
  Priority: {complaint.priority}
</p>
<p>
  <strong>Assigned Department:</strong>
  <select
    value={complaint.assigned_department || ""}
    onChange={(e) =>
      handleDepartmentChange(complaint.id, e.target.value)
    }
  >
    <option value="">Unassigned</option>
    <option value="Road Maintenance Department">Road Maintenance</option>
    <option value="Waste Management Department">Waste Management</option>
    <option value="Drainage Department">Drainage</option>
  </select>
</p>
                        {complaint.duplicate_warning && (
                          <p className="duplicate-warning">
                            Similar complaint detected: {complaint.duplicate_of}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              )}
              

              {activePage === 'GIS Intelligence' && (
                <div>
                  <p>Geographical distribution of civic issues across Ghaziabad.</p>
                  <GhaziabadMap />
                </div>
              )}

              {activePage === 'Hotspot Analysis' && (
                <div>
                  {hotspots.length > 0 ? (
  <div className="hotspot-grid">
  {hotspots.map((hotspot, index) => (
    <div key={index} className="hotspot-card">
      <div className="hotspot-card-header">
        <span className="hotspot-label">DETECTED HOTSPOT</span>
        <span className="hotspot-status">Needs Attention</span>
      </div>

      <h2>Hotspot #{hotspot.hotspot_id}</h2>

      <div className="hotspot-count">
        <strong>{hotspot.complaint_count}</strong>
        <span>Complaints detected</span>
      </div>

      <div className="hotspot-details">
        <p><strong>Issue categories:</strong> {hotspot.issues.join(", ")}</p>
        <p><strong>Latitude:</strong> {Number(hotspot.latitude).toFixed(5)}</p>
        <p><strong>Longitude:</strong> {Number(hotspot.longitude).toFixed(5)}</p>
      </div>

      <button
        className="small-button"
        onClick={() => setActivePage("GIS Intelligence")}
      >
        View on GIS Map →
      </button>
    </div>
  ))}
</div>
) : (
  <p>No hotspot data available yet.</p>
)}
                  
                </div>
              )}

              
{activePage === 'Departments' && (
  <section className="panel">
    <div className="panel-heading">
      <div>
        <h2>Municipal Departments</h2>
        <p>Live complaint distribution by department</p>
      </div>
    </div>

    <div className="category-list">
      {[
        {
          name: 'Road Maintenance Department',
          issue: 'road damage',
          responsibility: 'Potholes, damaged roads and infrastructure',
          icon: '🛣️',
        },
        {
          name: 'Waste Management Department',
          issue: 'garbage accumulation',
          responsibility: 'Garbage collection and waste disposal',
          icon: '🗑️',
        },
        {
          name: 'Drainage Department',
          issue: 'waterlogging',
          responsibility: 'Blocked drains and waterlogging',
          icon: '🌊',
        },
      ].map((department) => {
        const departmentComplaints = complaints.filter(
          (c) => c.issue?.toLowerCase() === department.issue
        )

        const pending = departmentComplaints.filter(
          (c) => c.status === 'Pending'
        ).length

        return (
          <div className="category-item" key={department.name}>
            <div className="category-icon">
              {department.icon}
            </div>

            <div className="category-info">
              <strong>{department.name}</strong>
              <small>{department.responsibility}</small>
            </div>

            <div className="category-value">
              <strong>{departmentComplaints.length}</strong>
              <small>Total complaints</small>
              <small>{pending} Pending</small>
            </div>
          </div>
        )
      })}
    </div>
  </section>
)}
              </div>
            </section>
          )}

        <section
          className="page-content"
          style={{ display: activePage === 'Overview' ? 'block' : 'none' }}
        >
          <div className="welcome-row">
            <div>
              <div className="eyebrow">SMART CIVIC INFRASTRUCTURE PLATFORM</div>
              <h1>City Overview</h1>
              <p>
                Monitor civic issues, understand urban patterns and improve city services.
              </p>
            </div>

            <button
              className="report-button"
              onClick={() => setActivePage('Live Complaints')}
            >
              + View complaints
            </button>
          </div>

          <div className="insight-banner">
            <div className="banner-symbol">✦</div>
            <div>
              <strong>Welcome to NagarSathi Intelligence</strong>
              <p>
                One unified view of civic complaints and urban infrastructure across Ghaziabad.
              </p>
            </div>
            <span className="pilot-tag">PILOT CITY · GZB</span>
          </div>

          <div className="section-heading">
            <div>
              <h2>City performance</h2>
              <p>Overview of reported civic issues</p>
            </div>
            <span className="live-label"><i></i> DEMO DATA</span>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-top">
                <span>Total complaints</span>
                <span className="stat-icon blue">▤</span>
              </div>
              <h2>{complaints.length}</h2>
              <div className="stat-note">Records in the database</div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Pending issues</span>
                <span className="stat-icon orange">◷</span>
              </div>
              <h2>{complaints.filter(c => c.status === 'Pending').length}</h2>
              <div className="stat-note">Needs attention</div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Resolved issues</span>
                <span className="stat-icon green">✓</span>
              </div>
              <h2>{complaints.filter(c => c.status === 'Resolved').length}</h2>
              <div className="stat-note">Marked resolved</div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Duplicate warnings</span>
                <span className="stat-icon red">⌖</span>
              </div>
              <h2>{complaints.filter(c => c.duplicate_warning).length}</h2>
              <div className="stat-note">Requires human review</div>
            </div>
          </div>

          <div className="dashboard-grid">
            <section className="panel map-panel">
              <div className="panel-heading">
                <div>
                  <h2>Geospatial intelligence</h2>
                  <p>Illustrative civic issue distribution · Ghaziabad</p>
                </div>

                <button
                  className="small-button"
                  onClick={() => setActivePage('GIS Intelligence')}
                >
                  Explore GIS ↗
                </button>
              </div>

              <div className="map-preview">
                <GhaziabadMap />
              </div>

              <div className="map-legend">
                <span><i className="legend-red"></i> High priority</span>
                <span><i className="legend-yellow"></i> Medium priority</span>
                <span><i className="legend-green"></i> Low priority</span>
              </div>
            </section>

            <section className="panel category-panel">
              <div className="panel-heading">
                <div>
                  <h2>Issue categories</h2>
                  <p>Reported complaints by type</p>
                </div>
              </div>

              <div className="category-list">
                <div className="category-item">
                  <div className="category-icon road">🚧</div>
                  <div className="category-info">
                    <strong>Road damage</strong>
                    <small>Infrastructure</small>
                  </div>
                  <div className="category-value">
                    <strong>{complaints.filter(c => c.issue === 'Road damage').length}</strong>
                  </div>
                </div>

                <div className="category-item">
                  <div className="category-icon garbage">🗑️</div>
                  <div className="category-info">
                    <strong>Garbage</strong>
                    <small>Waste management</small>
                  </div>
                  <div className="category-value">
                    <strong>{complaints.filter(c => c.issue === 'Garbage accumulation').length}</strong>
                  </div>
                </div>

                <div className="category-item">
                  <div className="category-icon water">🌊</div>
                  <div className="category-info">
                    <strong>Waterlogging</strong>
                    <small>Drainage</small>
                  </div>
                  <div className="category-value">
                    <strong>{complaints.filter(c => c.issue === 'Waterlogging').length}</strong>
                  </div>
                </div>
              </div>
              <div className="category-chart">
  <h3>Complaint Distribution</h3>

  <ResponsiveContainer width="100%" height={260}>
    <PieChart>
      <Pie
        data={categoryData}
        dataKey="value"
        nameKey="name"
        cx="50%"
        cy="50%"
        outerRadius={85}
        label
      >
        {categoryData.map((entry, index) => (
          <Cell
            key={entry.name}
            fill={['#2563eb', '#f97316', '#14b8a6'][index % 3]}
          />
        ))}
      </Pie>
      <Tooltip />
      <Legend />
    </PieChart>
  </ResponsiveContainer>
</div>

              <div className="category-footer">
                Counts are based on submitted database records.
              </div>
            </section>
          </div>

          <section className="panel complaints-panel">
            <div className="panel-heading complaints-heading">
              <div>
                <h2>Recent complaints</h2>
                <p>Latest reports submitted to the platform</p>
              </div>

              <div className="filter-area">
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option>All</option>
                  <option>Pending</option>
                  <option>In Progress</option>
                  <option>Resolved</option>
                </select>
                <select
  value={priorityFilter}
  onChange={(e) => setPriorityFilter(e.target.value)}
>
  <option value="All">All Priorities</option>
  <option value="Critical">Critical</option>
  <option value="High">High</option>
  <option value="Medium">Medium</option>
  <option value="Low">Low</option>
</select>

                <button
                  className="small-button"
                  onClick={() => setActivePage('Live Complaints')}
                >
                  View all ↗
                </button>
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>COMPLAINT ID</th>
                    <th>ISSUE TYPE</th>
                    <th>LOCATION</th>
                    <th>PRIORITY</th>
                    <th>STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredComplaints.map((item) => (
                    <tr key={item.id}>
                      <td className="complaint-id">{item.id}</td>
                      <td>{item.issue}</td>
                      <td>
                        {item.area}
                        <small className="ward">{item.ward}</small>
                      </td>
                      <td>
                        <span className={`priority ${(item.priority || 'Medium').toLowerCase()}`}>
                          {item.priority || 'Medium'}
                        </span>
                      </td>
                      <td>
  <select
    value={item.status || 'Pending'}
    onChange={(e) => handleStatusChange(item.id, e.target.value)}
  >
    <option value="Pending">Pending</option>
    <option value="In Progress">In Progress</option>
    <option value="Resolved">Resolved</option>
  </select>
</td>
<td>
  <select
    value={item.assigned_department || ''}
    onChange={(e) =>
      handleDepartmentChange(String(item.complaint_id || item.id || item.complaintId || ''), e.target.value)
    }
  >
    <option value="">Unassigned</option>
    <option value="Road Maintenance Department">Road Maintenance</option>
    <option value="Waste Management Department">Waste Management</option>
    <option value="Drainage Department">Drainage</option>
  </select>
</td>
                    </tr>
                  ))}

                  {filteredComplaints.length === 0 && (
                    <tr>
                      <td colSpan={5}>No complaints in this category.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="table-footer">
              Showing {filteredComplaints.length} database records.
            </div>
          </section>

          <footer className="footer">
            <span>© 2026 NagarSathi · Smart Civic Infrastructure</span>
            <span>Hack Uttar Pradesh 2026 · Track 4</span>
          </footer>
        </section>
      </main>
    </div>
  )
}

export default App
