
import { useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

interface CivicIssue {
  id: number
  title: string
  description: string
  category: string
  status: string
  latitude: number | null
  longitude: number | null
  createdAt: string
}

interface MapViewProps {
  issues: CivicIssue[]
}

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'POTHOLE':
      return '#e53935'
    case 'GARBAGE':
      return '#16a05a'
    case 'STREETLIGHT':
      return '#2864df'
    case 'WATER_LEAKAGE':
      return '#e5a126'
    default:
      return '#555555'
  }
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'REPORTED':
      return '#e53935'
    case 'IN_PROGRESS':
      return '#ff9800'
    case 'RESOLVED':
      return '#16a05a'
    default:
      return '#777777'
  }
}

const createIssueIcon = (category: string, status: string) => {
  const categoryColor = getCategoryColor(category)
  const statusColor = getStatusColor(status)

  return L.divIcon({
    className: 'custom-issue-marker',
    html: `<div style="
      background-color: ${categoryColor};
      width: 22px;
      height: 22px;
      border: 4px solid ${statusColor};
      border-radius: 50%;
      box-shadow: 0 2px 6px rgba(0,0,0,0.4);
    "></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -15],
  })
}

function MapView({ issues }: MapViewProps) {
  const [selectedCategory, setSelectedCategory] = useState('ALL')
  const [selectedStatus, setSelectedStatus] = useState('ALL')

  const validIssues = issues.filter(
    (issue) => issue.latitude !== null && issue.longitude !== null
  )

  const filteredIssues = validIssues.filter((issue) => {
    const categoryMatch =
      selectedCategory === 'ALL' || issue.category === selectedCategory

    const statusMatch =
      selectedStatus === 'ALL' || issue.status === selectedStatus

    return categoryMatch && statusMatch
  })

  return (
    <div className="map-container">

      <div className="map-filters">
        <h3>Filter Civic Issues</h3>

        <div className="filter-controls">
          <div>
            <label htmlFor="category-filter">Filter by Category</label>
            <select
              id="category-filter"
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
            >
              <option value="ALL">All Categories</option>
              <option value="POTHOLE">Pothole</option>
              <option value="GARBAGE">Garbage</option>
              <option value="STREETLIGHT">Streetlight</option>
              <option value="WATER_LEAKAGE">Water Leakage</option>
            </select>
          </div>

          <div>
            <label htmlFor="status-filter">Filter by Status</label>
            <select
              id="status-filter"
              value={selectedStatus}
              onChange={(event) => setSelectedStatus(event.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="REPORTED">Reported</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectedCategory('ALL')
              setSelectedStatus('ALL')
            }}
          >
            Reset Filters
          </button>
        </div>
      </div>

      <MapContainer
        center={[18.5204, 73.8567]}
        zoom={12}
        scrollWheelZoom={true}
        style={{ height: '450px', width: '100%', borderRadius: '15px' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {filteredIssues.map((issue) => (
          <Marker
            key={issue.id}
            position={[issue.latitude!, issue.longitude!]}
            icon={createIssueIcon(issue.category, issue.status)}
          >
            <Popup>
              <strong>{issue.title}</strong>
              <br /><br />
              <strong>Category:</strong> {issue.category}
              <br />
              <strong>Status:</strong> {issue.status}
              <br />
              <strong>Issue ID:</strong> {issue.id}
              <br /><br />
              {issue.description}
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <div className="map-legend">
        <h3>Category Colors (Marker Fill)</h3>
        <p><span style={{ color: '#e53935' }}>●</span> Pothole</p>
        <p><span style={{ color: '#16a05a' }}>●</span> Garbage</p>
        <p><span style={{ color: '#2864df' }}>●</span> Streetlight</p>
        <p><span style={{ color: '#e5a126' }}>●</span> Water Leakage</p>

        <h3>Status Colors (Marker Border)</h3>
        <p><span style={{ color: '#e53935' }}>●</span> Reported</p>
        <p><span style={{ color: '#ff9800' }}>●</span> In Progress</p>
        <p><span style={{ color: '#16a05a' }}>●</span> Resolved</p>
      </div>

      <p className="map-info">
        Showing {filteredIssues.length} of {validIssues.length} civic issue locations.
      </p>
    </div>
  )
}

export default MapView
