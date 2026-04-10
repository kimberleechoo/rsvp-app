import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Calendar, MapPin, Users, LogOut, Sparkles } from 'lucide-react'

export default function AdminDashboard({ token, onLogout }) {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchEvents()
  }, [])

  const fetchEvents = async () => {
    try {
      const res = await fetch('/api/events')
      const data = await res.json()
      setEvents(data)
    } catch (err) {
      console.error('Failed to fetch events:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Date TBD'
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
      })
    } catch {
      return dateStr
    }
  }

  return (
    <div className="app-layout">
      <nav className="navbar">
        <Link to="/admin" className="navbar-brand">
          <Sparkles size={22} />
          <span>RSVP</span> Manager
        </Link>
        <div className="navbar-actions">
          <Link to="/admin/event/new" className="btn btn-primary" id="create-event-btn">
            <Plus size={18} /> New Event
          </Link>
          <button onClick={onLogout} className="btn btn-secondary btn-icon" title="Logout" id="logout-btn">
            <LogOut size={18} />
          </button>
        </div>
      </nav>

      <div className="page-container">
        <div className="page-header fade-in">
          <h1>Your Events</h1>
          <p>Manage your RSVP events and track guest responses</p>
        </div>

        {loading ? (
          <div className="empty-state">
            <p>Loading events...</p>
          </div>
        ) : events.length === 0 ? (
          <div className="empty-state fade-in">
            <Calendar size={64} />
            <h3>No events yet</h3>
            <p>Create your first event to start collecting RSVPs from your guests.</p>
            <Link to="/admin/event/new" className="btn btn-primary btn-lg">
              <Plus size={20} /> Create Your First Event
            </Link>
          </div>
        ) : (
          <div className="card-grid">
            {events.map((event, idx) => (
              <Link
                to={`/admin/event/${event.id}`}
                key={event.id}
                className={`glass-card fade-in fade-in-delay-${(idx % 3) + 1}`}
                style={{ textDecoration: 'none', color: 'inherit' }}
                id={`event-card-${event.id}`}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <span className={`event-type-badge ${event.type}`}>
                    {event.type === 'wedding' ? '💍' : '🎂'} {event.type}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    #{event.id}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-display)', fontWeight: 600, marginBottom: '0.5rem' }}>
                  {event.title}
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '1rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Calendar size={14} /> {formatDate(event.event_date)}
                  </span>
                  {event.venue_name && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <MapPin size={14} /> {event.venue_name}
                    </span>
                  )}
                </div>

                {event.guest_counts && (
                  <div className="stats-row">
                    <span className="stat-badge attending">
                      <Users size={13} /> {event.guest_counts.attending} attending
                    </span>
                    <span className="stat-badge declined">
                      {event.guest_counts.declined} declined
                    </span>
                    <span className="stat-badge pending">
                      {event.guest_counts.pending} pending
                    </span>
                  </div>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
