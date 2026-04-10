import RSVPForm from '../components/RSVPForm'
import './BirthdayTemplate.css'

export default function BirthdayTemplate({ event, eventId }) {
  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
      })
    } catch {
      return dateStr
    }
  }

  const formatTime = (timeStr) => {
    if (!timeStr) return ''
    try {
      const [h, m] = timeStr.split(':')
      const hour = parseInt(h)
      const ampm = hour >= 12 ? 'PM' : 'AM'
      const displayHour = hour % 12 || 12
      return `${displayHour}:${m} ${ampm}`
    } catch {
      return timeStr
    }
  }

  return (
    <div className="bday-page">
      {/* Animated background blobs */}
      <div className="bday-bg-effects">
        <div className="bday-blob bday-blob-1"></div>
        <div className="bday-blob bday-blob-2"></div>
        <div className="bday-blob bday-blob-3"></div>
      </div>

      {/* Confetti particles */}
      <div className="bday-confetti">
        {Array.from({ length: 30 }, (_, i) => (
          <div
            key={i}
            className="bday-confetti-piece"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${3 + Math.random() * 4}s`,
              backgroundColor: ['#f472b6', '#a78bfa', '#60a5fa', '#34d399', '#fbbf24', '#fb923c'][Math.floor(Math.random() * 6)],
              width: `${4 + Math.random() * 6}px`,
              height: `${4 + Math.random() * 6}px`,
              borderRadius: Math.random() > 0.5 ? '50%' : '2px',
            }}
          />
        ))}
      </div>

      {/* Hero */}
      <section className="bday-hero">
        <div className="bday-hero-content">
          <div className="bday-emoji-burst">🎉</div>
          <p className="bday-tagline">You're Invited To</p>
          <h1 className="bday-title">{event.title || `${event.host_names}'s Birthday`}</h1>
          <div className="bday-host">
            Hosted by <span>{event.host_names || 'The Birthday Star'}</span>
          </div>

          {event.cover_message && (
            <p className="bday-cover-msg">{event.cover_message}</p>
          )}

          <a href="#rsvp-section" className="bday-cta-btn">
            🎂 RSVP Now
          </a>
        </div>
      </section>

      {/* Details */}
      <section className="bday-details">
        <div className="bday-details-inner">
          <h2 className="bday-section-title">Party Details 🎈</h2>

          <div className="bday-info-grid">
            {event.event_date && (
              <div className="bday-info-card">
                <div className="bday-info-icon">📅</div>
                <div className="bday-info-label">When</div>
                <div className="bday-info-value">{formatDate(event.event_date)}</div>
                {event.event_time && (
                  <div className="bday-info-time">{formatTime(event.event_time)}</div>
                )}
              </div>
            )}

            {(event.venue_name || event.location) && (
              <div className="bday-info-card">
                <div className="bday-info-icon">📍</div>
                <div className="bday-info-label">Where</div>
                <div className="bday-info-value">{event.venue_name || event.location}</div>
                {event.venue_name && event.location && (
                  <div className="bday-info-time">{event.location}</div>
                )}
              </div>
            )}
          </div>

          {event.description && (
            <div className="bday-description">
              <p>{event.description}</p>
            </div>
          )}

          {event.additional_info && (
            <div className="bday-extra-info">
              <h3>Good to Know 💡</h3>
              <p>{event.additional_info}</p>
            </div>
          )}
        </div>
      </section>

      {/* RSVP */}
      <section className="bday-rsvp" id="rsvp-section">
        <div className="bday-rsvp-inner">
          <h2 className="bday-section-title">Are You In? 🙌</h2>
          <p className="bday-rsvp-sub">Let us know if you can make it!</p>

          <div className="bday-rsvp-card">
            <RSVPForm eventId={eventId} accentColor="#a78bfa" />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bday-footer">
        <p>🎈 Can't wait to celebrate together! 🎈</p>
      </footer>
    </div>
  )
}
