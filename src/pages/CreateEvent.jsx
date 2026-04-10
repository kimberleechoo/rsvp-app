import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Sparkles, Save } from 'lucide-react'

export default function CreateEvent({ token, onLogout }) {
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    title: '',
    type: 'wedding',
    event_date: '',
    event_time: '',
    venue_name: '',
    location: '',
    host_names: '',
    description: '',
    cover_message: '',
    additional_info: '',
    template_id: 'wedding'
  })

  const updateField = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))

    // Auto-sync template with type
    if (field === 'type') {
      setForm(prev => ({ ...prev, [field]: value, template_id: value }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      const data = await res.json()
      if (res.ok) {
        navigate(`/admin/event/${data.id}`)
      }
    } catch (err) {
      console.error('Failed to create event:', err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="app-layout">
      <nav className="navbar">
        <Link to="/admin" className="navbar-brand">
          <Sparkles size={22} />
          <span>RSVP</span> Manager
        </Link>
      </nav>

      <div className="page-container" style={{ maxWidth: '800px' }}>
        <Link to="/admin" className="btn btn-secondary btn-sm" style={{ marginBottom: '1.5rem' }} id="back-to-dashboard">
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>

        <div className="page-header fade-in">
          <h1>Create New Event</h1>
          <p>Fill in the details for your event. You can always edit them later.</p>
        </div>

        <form onSubmit={handleSubmit} className="glass-card fade-in fade-in-delay-1">
          {/* Event Type */}
          <div className="form-group">
            <label className="form-label">Event Type</label>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              {['wedding', 'birthday'].map(type => (
                <button
                  key={type}
                  type="button"
                  className={`btn ${form.type === type ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => updateField('type', type)}
                  style={{ flex: 1, textTransform: 'capitalize' }}
                  id={`type-${type}`}
                >
                  {type === 'wedding' ? '💍' : '🎂'} {type}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div className="form-group">
            <label className="form-label" htmlFor="event-title">Event Title</label>
            <input
              id="event-title"
              className="form-input"
              placeholder={form.type === 'wedding' ? "Sarah & John's Wedding" : "Emma's 30th Birthday Bash"}
              value={form.title}
              onChange={e => updateField('title', e.target.value)}
              required
            />
          </div>

          {/* Host Names */}
          <div className="form-group">
            <label className="form-label" htmlFor="host-names">
              {form.type === 'wedding' ? 'Couple Names' : 'Host Name(s)'}
            </label>
            <input
              id="host-names"
              className="form-input"
              placeholder={form.type === 'wedding' ? 'Sarah & John' : 'Emma'}
              value={form.host_names}
              onChange={e => updateField('host_names', e.target.value)}
            />
          </div>

          {/* Date & Time */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="event-date">Date</label>
              <input
                id="event-date"
                type="date"
                className="form-input"
                value={form.event_date}
                onChange={e => updateField('event_date', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="event-time">Time</label>
              <input
                id="event-time"
                type="time"
                className="form-input"
                value={form.event_time}
                onChange={e => updateField('event_time', e.target.value)}
              />
            </div>
          </div>

          {/* Venue */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="venue-name">Venue Name</label>
              <input
                id="venue-name"
                className="form-input"
                placeholder="The Grand Ballroom"
                value={form.venue_name}
                onChange={e => updateField('venue_name', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="location">Address</label>
              <input
                id="location"
                className="form-input"
                placeholder="123 Main Street, City"
                value={form.location}
                onChange={e => updateField('location', e.target.value)}
              />
            </div>
          </div>

          {/* Cover Message */}
          <div className="form-group">
            <label className="form-label" htmlFor="cover-message">Cover Message</label>
            <textarea
              id="cover-message"
              className="form-textarea"
              placeholder={form.type === 'wedding'
                ? "Together with their families, Sarah & John invite you to celebrate their union..."
                : "You're invited to the party of the year! Come celebrate with us..."}
              value={form.cover_message}
              onChange={e => updateField('cover_message', e.target.value)}
              rows={3}
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label" htmlFor="description">Event Description</label>
            <textarea
              id="description"
              className="form-textarea"
              placeholder="Additional details about the event, dress code, schedule..."
              value={form.description}
              onChange={e => updateField('description', e.target.value)}
              rows={4}
            />
          </div>

          {/* Additional Info */}
          <div className="form-group">
            <label className="form-label" htmlFor="additional-info">Additional Info</label>
            <textarea
              id="additional-info"
              className="form-textarea"
              placeholder="Parking info, dietary options, gift registry..."
              value={form.additional_info}
              onChange={e => updateField('additional_info', e.target.value)}
              rows={3}
            />
          </div>

          {/* Template */}
          <div className="form-group">
            <label className="form-label">Template Style</label>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              {[
                { id: 'wedding', label: '💍 Elegant Wedding', desc: 'Serif fonts, gold accents, romantic feel' },
                { id: 'birthday', label: '🎂 Vibrant Birthday', desc: 'Bold colours, modern fonts, high energy' }
              ].map(tmpl => (
                <div
                  key={tmpl.id}
                  onClick={() => updateField('template_id', tmpl.id)}
                  className="glass-card"
                  style={{
                    flex: 1,
                    cursor: 'pointer',
                    padding: '1rem',
                    border: form.template_id === tmpl.id ? '2px solid var(--accent-primary)' : undefined,
                    boxShadow: form.template_id === tmpl.id ? 'var(--shadow-glow)' : undefined
                  }}
                  id={`template-${tmpl.id}`}
                >
                  <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{tmpl.label}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{tmpl.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={saving}
            id="save-event-btn"
          >
            <Save size={20} /> {saving ? 'Creating...' : 'Create Event'}
          </button>
        </form>
      </div>
    </div>
  )
}
