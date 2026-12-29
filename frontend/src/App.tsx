import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'

import MapView from './MapView'
import AnimatedCounter from './AnimatedCounter'
import './App.css'

interface CivicIssue {
  id: number
  title: string
  description: string
  category: string
  status: string
  latitude: number | null
  longitude: number | null
  createdAt: string
  imageUrl: string | null
}

const API_URL = 'http://localhost:8080/api'
const SERVER_URL = 'http://localhost:8080'

const STATUS_COLORS = ['#e5a126', '#2864df', '#16a05a']

const CATEGORY_COLORS = [
  '#16a05a',
  '#e5a126',
  '#2864df',
  '#16a0a0',
]

function App() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')
  const [message, setMessage] = useState('')
  const [issues, setIssues] = useState<CivicIssue[]>([])
  const [loading, setLoading] = useState(true)
  const [showSplash, setShowSplash] = useState(true)
  const [error, setError] = useState('')
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // GPS location states
  const [isLocating, setIsLocating] = useState(false)
  const [locationMessage, setLocationMessage] = useState('')

  // Clean up temporary image preview URL
  useEffect(() => {
    if (!selectedImage) {
      setImagePreview('')
      return
    }

    const previewUrl = URL.createObjectURL(selectedImage)
    setImagePreview(previewUrl)

    return () => URL.revokeObjectURL(previewUrl)
  }, [selectedImage])

  // Splash screen timer
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false)
    }, 2500)

    return () => clearTimeout(timer)
  }, [])

  // Scroll reveal animation
  useEffect(() => {
    const sections = document.querySelectorAll('.scroll-reveal')

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
            observer.unobserve(entry.target)
          }
        })
      },
      {
        threshold: 0.12,
      },
    )

    sections.forEach((section) => {
      observer.observe(section)
    })

    return () => observer.disconnect()
  }, [])

  // Fetch civic issues from backend
  const fetchIssues = async () => {
    try {
      setError('')

      const response = await fetch(`${API_URL}/issues`)

      if (!response.ok) {
        throw new Error('Unable to fetch civic issues')
      }

      const data: CivicIssue[] = await response.json()
      setIssues(data)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchIssues()
  }, [])

  // Dashboard statistics
  const totalIssues = issues.length

  const reportedIssues = issues.filter(
    (issue) => issue.status === 'REPORTED',
  ).length

  const inProgressIssues = issues.filter(
    (issue) => issue.status === 'IN_PROGRESS',
  ).length

  const resolvedIssues = issues.filter(
    (issue) => issue.status === 'RESOLVED',
  ).length

  // Advanced Dashboard Analytics
  const pendingIssues = reportedIssues + inProgressIssues

  const resolutionRate =
    totalIssues > 0
      ? Math.round((resolvedIssues / totalIssues) * 100)
      : 0

  const issuesWithLocation = issues.filter(
    (issue) =>
      issue.latitude !== null &&
      issue.longitude !== null,
  ).length

  const locationCoverage =
    totalIssues > 0
      ? Math.round(
          (issuesWithLocation / totalIssues) * 100,
        )
      : 0

  // AI Category statistics
  const potholeCount = issues.filter(
    (issue) => issue.category === 'POTHOLE',
  ).length

  const garbageCount = issues.filter(
    (issue) => issue.category === 'GARBAGE',
  ).length

  const streetlightCount = issues.filter(
    (issue) => issue.category === 'STREETLIGHT',
  ).length

  const waterLeakageCount = issues.filter(
    (issue) => issue.category === 'WATER_LEAKAGE',
  ).length

  // Status chart data
  const statusChartData = [
    { name: 'Reported', value: reportedIssues },
    { name: 'In Progress', value: inProgressIssues },
    { name: 'Resolved', value: resolvedIssues },
  ]

  // Category chart data
  const categoryChartData = [
    { name: 'Potholes', value: potholeCount },
    { name: 'Garbage', value: garbageCount },
    { name: 'Streetlights', value: streetlightCount },
    { name: 'Water Leakage', value: waterLeakageCount },
  ]

  // Detect user's current GPS location
  const detectLocation = () => {
    setLocationMessage('')

    if (!navigator.geolocation) {
      setLocationMessage(
        'Geolocation is not supported by your browser.',
      )
      return
    }

    setIsLocating(true)

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude.toFixed(6))
        setLongitude(position.coords.longitude.toFixed(6))

        setLocationMessage(
          'Location detected successfully!',
        )

        setIsLocating(false)
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setLocationMessage(
            'Location permission denied. Please allow location access.',
          )
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setLocationMessage(
            'Unable to detect your current location.',
          )
        } else if (error.code === error.TIMEOUT) {
          setLocationMessage(
            'Location request timed out. Please try again.',
          )
        } else {
          setLocationMessage(
            'Something went wrong while detecting location.',
          )
        }

        setIsLocating(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    )
  }

  // Submit new civic issue, with an optional image
  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()

    setMessage('')
    setError('')

    if (!title.trim() || !description.trim()) {
      setMessage('Please enter the title and description.')
      return
    }

    setIsSubmitting(true)

    try {
      let uploadedImageUrl: string | null = null

      // Upload the selected image first, if the user chose one
      if (selectedImage) {
        const imageFormData = new FormData()
        imageFormData.append('image', selectedImage)

        const uploadResponse = await fetch(`${API_URL}/uploads`, {
          method: 'POST',
          body: imageFormData,
        })

        const uploadResult = await uploadResponse.json()

        if (!uploadResponse.ok || !uploadResult.success) {
          throw new Error(
            uploadResult.message || 'Image upload failed',
          )
        }

        uploadedImageUrl = uploadResult.imageUrl
      }

      // Submit the complaint and the returned image URL
      const response = await fetch(`${API_URL}/issues`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          latitude: latitude ? Number(latitude) : null,
          longitude: longitude ? Number(longitude) : null,
          imageUrl: uploadedImageUrl,
        }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(errorText || 'Failed to submit issue')
      }

      const result = await response.json()

      setMessage(
        `Issue submitted successfully! AI Category: ${
          result.category || 'Pending classification'
        }`,
      )

      setTitle('')
      setDescription('')
      setLatitude('')
      setLongitude('')
      setLocationMessage('')
      setSelectedImage(null)

      await fetchIssues()
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : 'Something went wrong while submitting the issue.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  // Update issue status
  const handleStatusChange = async (
    id: number,
    status: string,
  ) => {
    try {
      const response = await fetch(
        `${API_URL}/issues/${id}/status`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status }),
        },
      )

      if (!response.ok) {
        throw new Error('Failed to update issue status')
      }

      await fetchIssues()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to update status',
      )
    }
  }

  return (
    <div className="app">

      {/* Animated Splash Screen */}
      {showSplash && (
        <div className="splash-screen">
          <div className="splash-content">
            <div className="splash-logo">
              <span className="splash-logo-icon">C</span>
            </div>

            <h1>CivicLens <span>AI</span></h1>

            <p>
              Building Smarter Cities with Artificial Intelligence
            </p>

            <div className="splash-loader">
              <div className="splash-loader-bar"></div>
            </div>

            <small>Initializing CivicLens AI...</small>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="navbar">
        <div className="logo">
          <h2>CivicLens AI</h2>
        </div>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#dashboard">Dashboard</a>
          <a href="#analytics">Analytics</a>
          <a href="#map">City Map</a>
          <a href="#report">Report Issue</a>
          <a href="#issues">Issues</a>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="hero scroll-reveal">
        <div className="hero-content">
          <h1>Building Better Cities with AI</h1>

          <p>
            Report civic problems, track their progress and
            help create a cleaner, safer and smarter city.
          </p>

          <a href="#report" className="hero-button">
            Report an Issue
          </a>
        </div>
      </section>

      {/* Features Section */}
      <section className="features scroll-reveal">
        <h2>What CivicLens AI Offers</h2>

        <div className="features-grid">
          <div className="feature-card">
            <h3>AI Classification</h3>
            <p>
              Automatically identify civic problems using
              artificial intelligence.
            </p>
          </div>

          <div className="feature-card">
            <h3>Issue Tracking</h3>
            <p>
              Monitor reported issues and their resolution
              status.
            </p>
          </div>

          <div className="feature-card">
            <h3>Interactive City Map</h3>
            <p>
              View reported civic issues at their geographical
              locations.
            </p>
          </div>
        </div>
      </section>

      {/* Dashboard */}
      <section id="dashboard" className="section scroll-reveal">
        <h2>Dashboard Overview</h2>

        <p className="section-description">
          Real-time overview of reported civic issues.
        </p>

        {loading ? (
          <p>Loading dashboard statistics...</p>
        ) : (
          <>
            {error && (
              <p className="error-message">{error}</p>
            )}

            <div className="stats-grid">
              <div className="stat-card">
                <h3>Total Issues</h3>
                <p><AnimatedCounter value={totalIssues} /></p>
              </div>

              <div className="stat-card">
                <h3>Reported</h3>
                <p><AnimatedCounter value={reportedIssues} /></p>
              </div>

              <div className="stat-card">
                <h3>In Progress</h3>
                <p><AnimatedCounter value={inProgressIssues} /></p>
              </div>

              <div className="stat-card">
                <h3>Resolved</h3>
                <p><AnimatedCounter value={resolvedIssues} /></p>
              </div>
            </div>

            <h2 className="sub-heading">
              Advanced Dashboard Analytics
            </h2>

            <div className="stats-grid">
              <div className="stat-card">
                <h3>Pending Issues</h3>
                <p><AnimatedCounter value={pendingIssues} /></p>
                <small>Reported + In Progress</small>
              </div>

              <div className="stat-card">
                <h3>Resolution Rate</h3>
                <p>
                  <AnimatedCounter value={resolutionRate} suffix="%" />
                </p>
                <small>Percentage of resolved issues</small>
              </div>

              <div className="stat-card">
                <h3>Issues With Location</h3>
                <p><AnimatedCounter value={issuesWithLocation} /></p>
                <small>Issues with GPS coordinates</small>
              </div>

              <div className="stat-card">
                <h3>Location Coverage</h3>
                <p>
                  <AnimatedCounter value={locationCoverage} suffix="%" />
                </p>
                <small>Percentage with location data</small>
              </div>
            </div>

            <h2 className="sub-heading">
              AI Category Statistics
            </h2>

            <div className="stats-grid">
              <div className="stat-card">
                <h3>Potholes</h3>
                <p><AnimatedCounter value={potholeCount} /></p>
              </div>

              <div className="stat-card">
                <h3>Garbage</h3>
                <p><AnimatedCounter value={garbageCount} /></p>
              </div>

              <div className="stat-card">
                <h3>Streetlights</h3>
                <p><AnimatedCounter value={streetlightCount} /></p>
              </div>

              <div className="stat-card">
                <h3>Water Leakage</h3>
                <p><AnimatedCounter value={waterLeakageCount} /></p>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Visual Analytics */}
      <section id="analytics" className="section scroll-reveal">
        <h2>Visual Analytics Dashboard</h2>

        <p className="section-description">
          Understand civic problems through visual data.
        </p>

        {totalIssues === 0 ? (
          <p>No issue data available for analytics yet.</p>
        ) : (
          <div className="chart-grid">
            <div className="chart-card">
              <h3>Issue Status Distribution</h3>

              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label
                  >
                    {statusChartData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={STATUS_COLORS[index]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-card">
              <h3>Issue Category Distribution</h3>

              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={categoryChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />

                  <Bar dataKey="value" name="Issues">
                    {categoryChartData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={CATEGORY_COLORS[index]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </section>

      {/* Interactive City Map */}
      <section id="map" className="section scroll-reveal">
        <h2>Interactive City Map</h2>

        <p className="section-description">
          Explore civic issues based on their geographical locations.
        </p>

        <MapView issues={issues} />
      </section>

      {/* Report Issue */}
      <section id="report" className="section scroll-reveal">
        <h2>Report a Civic Issue</h2>

        <p className="section-description">
          Help improve your city by reporting a problem.
        </p>

        <form className="issue-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="issue-title">Issue Title</label>

            <input
              id="issue-title"
              type="text"
              placeholder="Example: Large pothole near main road"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="issue-description">
              Issue Description
            </label>

            <textarea
              id="issue-description"
              placeholder="Describe the civic problem..."
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              required
            />
          </div>

          {/* Optional complaint image upload */}
          <div className="form-group">
            <label htmlFor="issue-image">
              Attach Issue Image (Optional)
            </label>

            <input
              id="issue-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {
                const file = event.target.files?.[0]

                if (!file) {
                  setSelectedImage(null)
                  return
                }

                const allowedTypes = [
                  'image/jpeg',
                  'image/png',
                  'image/webp',
                ]

                if (!allowedTypes.includes(file.type)) {
                  setMessage('Please select a JPG, PNG, or WEBP image.')
                  event.target.value = ''
                  setSelectedImage(null)
                  return
                }

                if (file.size > 5 * 1024 * 1024) {
                  setMessage('Image size must be less than 5 MB.')
                  event.target.value = ''
                  setSelectedImage(null)
                  return
                }

                setMessage('')
                setSelectedImage(file)
              }}
            />

            <small>
              Accepted formats: JPG, PNG, WEBP. Maximum size: 5 MB.
            </small>

            {imagePreview && (
              <div style={{ marginTop: '12px' }}>
                <p><strong>Image Preview:</strong></p>

                <img
                  src={imagePreview}
                  alt="Selected complaint preview"
                  style={{
                    display: 'block',
                    width: '100%',
                    maxWidth: '320px',
                    maxHeight: '220px',
                    objectFit: 'cover',
                    borderRadius: '10px',
                    border: '1px solid #d1d5db',
                  }}
                />

                <button
                  type="button"
                  className="submit-button"
                  style={{ marginTop: '10px' }}
                  onClick={() => setSelectedImage(null)}
                >
                  Remove Image
                </button>
              </div>
            )}
          </div>

          {/* GPS Location Button */}
          <div className="form-group">
            <label>Issue Location</label>

            <button
              type="button"
              className="submit-button"
              onClick={detectLocation}
              disabled={isLocating}
            >
              {isLocating
                ? 'Detecting Location...'
                : '📍 Detect My Location'}
            </button>

            {locationMessage && (
              <p
                className={
                  locationMessage.includes('successfully')
                    ? 'success-message'
                    : 'error-message'
                }
              >
                {locationMessage}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="latitude">Latitude</label>

            <input
              id="latitude"
              type="number"
              step="any"
              placeholder="GPS latitude will appear here"
              value={latitude}
              onChange={(event) => setLatitude(event.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="longitude">Longitude</label>

            <input
              id="longitude"
              type="number"
              step="any"
              placeholder="GPS longitude will appear here"
              value={longitude}
              onChange={(event) => setLongitude(event.target.value)}
            />
          </div>

          <button
            type="submit"
            className="submit-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Issue'}
          </button>

          {message && (
            <p className="success-message">{message}</p>
          )}
        </form>
      </section>

      {/* Reported Issues */}
      <section id="issues" className="section scroll-reveal">
        <h2>Reported Civic Issues</h2>

        <p className="section-description">
          View and manage submitted civic complaints.
        </p>

        {error && (
          <p className="error-message">{error}</p>
        )}

        {loading ? (
          <p>Loading issues...</p>
        ) : issues.length === 0 ? (
          <p>No civic issues reported yet.</p>
        ) : (
          <div className="issues-grid">
            {issues.map((issue) => (
              <div className="issue-card" key={issue.id}>
                <h3>{issue.title}</h3>

                {issue.imageUrl && (
                  <img
                    src={`${SERVER_URL}${issue.imageUrl}`}
                    alt={`Photo for ${issue.title}`}
                    loading="lazy"
                    style={{
                      display: 'block',
                      width: '100%',
                      maxHeight: '240px',
                      objectFit: 'cover',
                      borderRadius: '10px',
                      marginBottom: '14px',
                    }}
                  />
                )}

                <p>{issue.description}</p>

                <p>
                  <strong>Issue ID:</strong> {issue.id}
                </p>

                <p>
                  <strong>AI Category:</strong> {issue.category}
                </p>

                <p>
                  <strong>Location:</strong>{' '}
                  {issue.latitude !== null && issue.longitude !== null
                    ? `${issue.latitude}, ${issue.longitude}`
                    : 'Not provided'}
                </p>

                <p>
                  <strong>Created:</strong>{' '}
                  {new Date(issue.createdAt).toLocaleString()}
                </p>

                <div className="status-control">
                  <label htmlFor={`status-${issue.id}`}>
                    Update Status:
                  </label>

                  <select
                    id={`status-${issue.id}`}
                    value={issue.status}
                    onChange={(event) =>
                      handleStatusChange(issue.id, event.target.value)
                    }
                  >
                    <option value="REPORTED">Reported</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="footer">
        <h3>CivicLens AI</h3>

        <p>
          AI-powered civic issue reporting and monitoring platform.
        </p>

        <p>© 2026 CivicLens AI. All Rights Reserved.</p>
      </footer>
    </div>
  )
}

export default App