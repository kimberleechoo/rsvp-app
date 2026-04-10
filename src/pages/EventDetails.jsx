import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft, Sparkles, Download, ExternalLink, Trash2,
  Users, CheckCircle, XCircle, Clock, Copy, Check
} from 'lucide-react'

export default function EventDetails({ token, onLogout }) {
  const { id } = useParams()
  const [event, setEvent] = useState(null)
  const [guests, setGuests] = useState([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    fetchData()
  }, [id])

  const fetchData = async () => {
    try {
      const [eventRes, guestsRes] = await Promise.all([
        fetch(`/api/events/${id}`),
        fetch(`/api/events/${id}/guests`)
      ])
      const eventData = await eventRes.json()
      const guestsData = await guestsRes.json()
      setEvent(eventData)
      setGuests(guestsData)
    } catch (err) {
      console.error('Failed to fetch data:', err)
    } finally {
      setLoading(false)
    }
  }

  const copyPublicLink = () => {
    const link = `${window.location.origin}/e/${id}`
    navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleExport = () => {
    window.open(`/api/events/${id}/export`, '_blank')
  }

  const handleDeleteGuest = async (guestId) => {
    if (!confirm('Remove this guest?')) return
    try {
      await fetch(`/api/guests/${guestId}`, { method: 'DELETE' })
      showToast('Guest removed', 'success')
      fetchData()
    } catch {
      showToast('Failed to remove guest', 'error')
    }
  }

  const handleDeleteEvent = async () => {
    if (!confirm('Are you sure you want to delete this entire event? This cannot be undone.')) return
    try {
      await fetch(`/api/events/${id}`, { method: 'DELETE' })
      window.location.href = '/admin'
    } catch {
      showToast('Failed to delete event', 'error')
    }
  }

  const showToast = (message, type) => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return 'TBD'
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
      })
    } catch {
      return dateStr
    }
  }

  if (loading) {
    return (
      <div className="app-layout">
        <nav className="navbar">
          <Link to="/admin" className="navbar-brand"><Sparkles size={22} /> <span>RSVP</span> Manager</Link>
        </nav>
        <div className="page-container"><div className="empty-state"><p>Loading...</p></div></div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="app-layout">
        <nav className="navbar">
          <Link to="/admin" className="navbar-brand"><Sparkles size={22} /> <span>RSVP</span> Manager</Link>
        </nav>
        <div className="page-container">
          <div className="empty-state">
            <h3>Event not found</h3>
            <Link to="/admin" className="btn btn-primary">Back to Dashboard</Link>
          </div>
        </div>
      </div>
    )
  }

  const attending = guests.filter(g => g.status === 'attending')
  const declined = guests.filter(g => g.status === 'declined')
  const pending = guests.filter(g => g.status === 'pending')
  const totalPlusOnes = attending.reduce((sum, g) => sum + (g.plus_ones || 0), 0)

  return (
    <div className="app-layout">
      <nav className="navbar">
        <Link to="/admin" className="navbar-brand">
          <Sparkles size={22} /> <span>RSVP</span> Manager
        </Link>
      </nav>

      <div className="page-container">
        <Link to="/admin" className="btn btn-secondary btn-sm" style={{ marginBottom: '1.5rem' }} id="back-btn">
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>

        {/* Event Header */}
        <div className="glass-card fade-in" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <span className={`event-type-badge ${event.type}`} style={{ marginBottom: '0.5rem' }}>
                {event.type === 'wedding' ? '💍' : '🎂'} {event.type}
              </span>
              <h1 style={{ fontSize: '1.75rem', fontFamily: 'var(--font-display)', fontWeight: 700, marginTop: '0.5rem' }}>
                {event.title}
              </h1>
              <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                {formatDate(event.event_date)} {event.event_time && `at ${event.event_time}`}
              </p>
              {event.venue_name && (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  📍 {event.venue_name} {event.location && `— ${event.location}`}
                </p>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button onClick={copyPublicLink} className="btn btn-secondary btn-sm" id="copy-link-btn">
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Copied!' : 'Copy Link'}
              </button>
              <a href={`/e/${id}`} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm" id="preview-btn">
                <ExternalLink size={16} /> Preview
              </a>
              <button onClick={handleExport} className="btn btn-success btn-sm" id="export-btn">
                <Download size={16} /> Export CSV
              </button>
              <button onClick={handleDeleteEvent} className="btn btn-danger btn-sm" id="delete-event-btn">
                <Trash2 size={16} /> Delete
              </button>
            </div>
          </div>

          {/* Public Link */}
          <div style={{
            marginTop: '1.25rem',
            padding: '0.6rem 1rem',
            background: 'rgba(255,255,255,0.03)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-subtle)',
            fontFamily: 'monospace',
            fontSize: '0.85rem',
            color: 'var(--accent-secondary)',
            wordBreak: 'break-all'
          }}>
            🔗 {window.location.origin}/e/{id}
          </div>
        </div>

        {/* Stats Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          {[
            { icon: <Users size={22} />, label: 'Total Responses', value: guests.length, color: 'var(--accent-primary)' },
            { icon: <CheckCircle size={22} />, label: 'Attending', value: `${attending.length}${totalPlusOnes > 0 ? ` (+${totalPlusOnes})` : ''}`, color: 'var(--accent-success)' },
            { icon: <XCircle size={22} />, label: 'Declined', value: declined.length, color: 'var(--accent-danger)' },
            { icon: <Clock size={22} />, label: 'Pending', value: pending.length, color: 'var(--accent-warning)' },
          ].map((stat, i) => (
            <div key={i} className={`glass-card fade-in fade-in-delay-${(i % 3) + 1}`} style={{ padding: '1.25rem', textAlign: 'center' }}>
              <div style={{ color: stat.color, marginBottom: '0.5rem' }}>{stat.icon}</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: stat.color }}>{stat.value}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Guest Table */}
        <div className="glass-card fade-in fade-in-delay-2">
          <h2 style={{ fontSize: '1.15rem', fontFamily: 'var(--font-display)', marginBottom: '0.5rem' }}>
            Guest Responses
          </h2>

          {guests.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <Users size={48} />
              <h3>No responses yet</h3>
              <p>Share the public link with your guests to start collecting RSVPs.</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th>+Guests</th>
                    <th>Dietary</th>
                    <th>Message</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {guests.map(guest => (
                    <tr key={guest.id}>
                      <td style={{ fontWeight: 500 }}>{guest.name}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{guest.email || '—'}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{guest.phone || '—'}</td>
                      <td>
                        <span className={`status-pill ${guest.status}`}>
                          {guest.status === 'attending' && <CheckCircle size={12} />}
                          {guest.status === 'declined' && <XCircle size={12} />}
                          {guest.status === 'pending' && <Clock size={12} />}
                          {guest.status}
                        </span>
                      </td>
                      <td>{guest.plus_ones || 0}</td>
                      <td style={{ color: 'var(--text-secondary)', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {guest.dietary_notes || '—'}
                      </td>
                      <td style={{ color: 'var(--text-secondary)', maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {guest.message || '—'}
                      </td>
                      <td>
                        <button
                          onClick={() => handleDeleteGuest(guest.id)}
                          className="btn btn-danger btn-sm"
                          style={{ padding: '0.25rem 0.5rem' }}
                          title="Remove guest"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className={`toast ${toast.type}`}>{toast.message}</div>
      )}
    </div>
  )
}
