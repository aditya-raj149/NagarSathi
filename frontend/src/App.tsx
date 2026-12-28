
import { useState } from 'react'
import './App.css'
import GhaziabadMap from './GhaziabadMap'
const complaints = [
  { id: 'NGZ-1024', issue: 'Road damage', area: 'Indirapuram', ward: 'Ward 42', date: '27 Dec 2026', status: 'Pending', priority: 'High', icon: '🚧' },
  { id: 'NGZ-1023', issue: 'Garbage accumulation', area: 'Vasundhara', ward: 'Ward 31', date: '27 Dec 2026', status: 'In Progress', priority: 'Medium', icon: '🗑️' },
  { id: 'NGZ-1022', issue: 'Waterlogging', area: 'Kaushambi', ward: 'Ward 18', date: '26 Dec 2026', status: 'Pending', priority: 'High', icon: '🌊' },
  { id: 'NGZ-1021', issue: 'Road damage', area: 'Raj Nagar', ward: 'Ward 12', date: '26 Dec 2026', status: 'Resolved', priority: 'Low', icon: '🚧' },
  { id: 'NGZ-1020', issue: 'Garbage accumulation', area: 'Crossings Republik', ward: 'Ward 56', date: '25 Dec 2026', status: 'In Progress', priority: 'Medium', icon: '🗑️' },
]

function App() {
  const [activePage, setActivePage] = useState('Overview')
  const [filter, setFilter] = useState('All')

  const filteredComplaints = complaints.filter((item) =>
    filter === 'All' || item.status === filter
  )

  const menu = [
    { name: 'Overview', icon: '◫' },
    { name: 'Live Complaints', icon: '▤' },
    { name: 'GIS Intelligence', icon: '◎' },
    { name: 'Hotspot Analysis', icon: '⌖' },
    { name: 'Departments', icon: '▦' },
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
              {item.name === 'Live Complaints' && <span className="nav-count">24</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-status">
            <span className="status-dot"></span>
            <div>
              <strong>System Operational</strong>
              <small>All services running</small>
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
          <div className="breadcrumb">Workspace <span>/</span> <strong>{activePage}</strong></div>
          <div className="top-actions">
            <span className="today">◷ &nbsp;27 December 2026</span>
            <button className="notification">♧<i></i></button>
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
    <div>
      <p>Review and monitor reported civic complaints.</p>
      <p>Total complaints: 24</p>
      <p>Pending: 12 | In Progress: 8 | Resolved: 4</p>
      <p>Categories: Road Damage, Garbage, Waterlogging</p>
      {activePage === 'Live Complaints' && (
  <div className="live-complaints-table">
    <div className="complaints-toolbar">
      <h3>All Reported Complaints</h3>
      <span>{filteredComplaints.length} Records</span>
    </div>

    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Complaint ID</th>
            <th>Issue Type</th>
            <th>Location</th>
            <th>Date</th>
            <th>Priority</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {filteredComplaints.map((item) => (
            <tr key={item.id}>
              <td>{item.id}</td>
              <td>{item.issue}</td>
              <td>{item.area}</td>
              <td>{item.date}</td>
              <td>{item.priority}</td>
              <td>{item.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
)}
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
      <p>Areas with recurring civic problems.</p>
      <p>High Priority: Indirapuram</p>
      <p>Medium Priority: Vasundhara</p>
      <p>Low Priority: Kaushambi</p>
    </div>
  )}

  {activePage === 'Departments' && (
    <div>
      <p>Municipal departments and responsibilities.</p>
      <p>Road Maintenance Department</p>
      <p>Waste Management Department</p>
      <p>Drainage Department</p>
    </div>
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
              <h1>{activePage === 'Overview' ? 'City Overview' : activePage}</h1>
              <p>Monitor civic issues, understand urban patterns and improve city services.</p>
            </div>
            <button className="report-button" onClick={() => setActivePage('Live Complaints')}>
              + View complaints
            </button>
          </div>

          <div className="insight-banner">
            <div className="banner-symbol">✦</div>
            <div>
              <strong>Welcome to NagarSathi Intelligence</strong>
              <p>One unified view of civic complaints and urban infrastructure across Ghaziabad.</p>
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
              <div className="stat-top"><span>Total complaints</span><span className="stat-icon blue">▤</span></div>
              <h2>1,284</h2>
              <div className="stat-note">Across all monitored wards</div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Pending issues</span><span className="stat-icon orange">◷</span></div>
              <h2>246</h2>
              <div className="stat-note"><b className="orange-text">Needs attention</b> · Demo data</div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Resolved issues</span><span className="stat-icon green">✓</span></div>
              <h2>892</h2>
              <div className="stat-note">Marked resolved in demo</div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Priority hotspots</span><span className="stat-icon red">⌖</span></div>
              <h2>18</h2>
              <div className="stat-note">Areas requiring review</div>
            </div>
          </div>

          <div className="dashboard-grid">
            <section className="panel map-panel">
              <div className="panel-heading">
                <div>
                  <h2>Geospatial intelligence</h2>
                  <p>Illustrative civic issue distribution · Ghaziabad</p>
                </div>
                <button className="small-button" onClick={() => setActivePage('GIS Intelligence')}>Explore GIS ↗</button>
              </div>

              <div className="map-preview">
                <GhaziabadMap />
              </div>
              <div className="map-legend">
                <span><i className="legend-red"></i> High priority</span>
                <span><i className="legend-yellow"></i> Medium priority</span>
                <span><i className="legend-green"></i> Low priority</span>
              </div>
              <div className="stats-grid">
  <div className="stat-card">
    <div className="stat-top"><span>Total hotspots</span></div>
    <h2>3</h2>
    <div className="stat-note">Detected locations</div>
  </div>

  <div className="stat-card">
    <div className="stat-top"><span>High priority</span></div>
    <h2>1</h2>
    <div className="stat-note">Requires urgent attention</div>
  </div>

  <div className="stat-card">
    <div className="stat-top"><span>Medium priority</span></div>
    <h2>1</h2>
    <div className="stat-note">Needs monitoring</div>
  </div>

  <div className="stat-card">
    <div className="stat-top"><span>Low priority</span></div>
    <h2>1</h2>
    <div className="stat-note">Routine monitoring</div>
  </div>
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
                  <div className="category-info"><strong>Road damage</strong><small>Infrastructure</small></div>
                  <div className="category-value"><strong>486</strong><div className="progress"><i style={{width:'78%'}}></i></div></div>
                </div>
                <div className="category-item">
                  <div className="category-icon garbage">🗑️</div>
                  <div className="category-info"><strong>Garbage</strong><small>Waste management</small></div>
                  <div className="category-value"><strong>452</strong><div className="progress"><i style={{width:'70%'}}></i></div></div>
                </div>
                <div className="category-item">
                  <div className="category-icon water">🌊</div>
                  <div className="category-info"><strong>Waterlogging</strong><small>Drainage</small></div>
                  <div className="category-value"><strong>346</strong><div className="progress"><i style={{width:'54%'}}></i></div></div>
                </div>
              </div>
              <div className="category-footer">All figures shown are illustrative demo data.</div>
            </section>
          </div>

          <section className="panel complaints-panel">
            <div className="panel-heading complaints-heading">
              <div>
                <h2>Recent complaints</h2>
                <p>Latest reports submitted to the platform</p>
              </div>
              <div className="filter-area">
                <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                  <option>All</option>
                  <option>Pending</option>
                  <option>In Progress</option>
                  <option>Resolved</option>
                </select>
                <button className="small-button" onClick={() => setActivePage('Live Complaints')}>View all ↗</button>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>COMPLAINT ID</th><th>ISSUE TYPE</th><th>LOCATION</th><th>DATE</th><th>PRIORITY</th><th>STATUS</th></tr>
                </thead>
                <tbody>
                  {filteredComplaints.map((item) => (
                    <tr key={item.id}>
                      <td className="complaint-id">{item.id}</td>
                      <td><span className="issue-icon">{item.icon}</span>{item.issue}</td>
                      <td>{item.area}<small className="ward">{item.ward}</small></td>
                      <td>{item.date}</td>
                      <td><span className={`priority ${item.priority.toLowerCase()}`}>{item.priority}</span></td>
                      <td><span className={`status ${item.status.toLowerCase().replace(' ', '-')}`}>{item.status}</span></td>
                    </tr>
                  ))}
                  {filteredComplaints.length === 0 && <tr><td colSpan={6}>No complaints in this category.</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="table-footer">Showing {filteredComplaints.length} sample complaints · Synthetic demo records</div>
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
