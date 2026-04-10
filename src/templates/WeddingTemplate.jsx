import RSVPForm from '../components/RSVPForm'
import './WeddingTemplate.css'

export default function WeddingTemplate({ event, eventId }) {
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
    <div className="wedding-page">
      {/* Floating decorative elements */}
      <div className="wedding-particles">
        {Array.from({ length: 20 }, (_, i) => (
          <div
            key={i}
            className="wedding-particle"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 8}s`,
              animationDuration: `${6 + Math.random() * 6}s`,
              opacity: 0.15 + Math.random() * 0.25,
              fontSize: `${0.6 + Math.random() * 0.8}rem`
            }}
          >
            ✦
          </div>
        ))}
      </div>

      {/* Hero Section */}
      <section className="wedding-hero">
        <div className="wedding-hero-content">
          <div className="wedding-ornament">✦ ✦ ✦</div>
          <p className="wedding-subtitle">Together with their families</p>
          <h1 className="wedding-names">{event.host_names || event.title}</h1>
          <div className="wedding-divider">
            <span className="wedding-divider-text">request the pleasure of your company</span>
          </div>

          {event.cover_message && (
            <p className="wedding-message">{event.cover_message}</p>
          )}
        </div>
      </section>

      {/* Details Section */}
      <section className="wedding-details">
        <div className="wedding-details-inner">
          <h2 className="wedding-section-title">
            <span className="wedding-ornament-sm">✦</span>
            Celebration Details
            <span className="wedding-ornament-sm">✦</span>
          </h2>

          <div className="wedding-detail-cards">
            {event.event_date && (
              <div className="wedding-detail-card">
                <div className="wedding-detail-icon">📅</div>
                <h3>Date</h3>
                <p>{formatDate(event.event_date)}</p>
              </div>
            )}

            {event.event_time && (
              <div className="wedding-detail-card">
                <div className="wedding-detail-icon">🕐</div>
                <h3>Time</h3>
                <p>{formatTime(event.event_time)}</p>
              </div>
            )}

            {(event.venue_name || event.location) && (
              <div className="wedding-detail-card">
                <div className="wedding-detail-icon">📍</div>
                <h3>Venue</h3>
                <p>{event.venue_name}</p>
                {event.location && <p className="wedding-detail-sub">{event.location}</p>}
              </div>
            )}
          </div>

          {event.description && (
            <div className="wedding-description">
              <p>{event.description}</p>
            </div>
          )}

          {event.additional_info && (
            <div className="wedding-additional">
              <h3>Additional Information</h3>
              <p>{event.additional_info}</p>
            </div>
          )}
        </div>
      </section>

      {/* RSVP Section */}
      <section className="wedding-rsvp" id="rsvp-section">
        <div className="wedding-rsvp-inner">
          <h2 className="wedding-section-title">
            <span className="wedding-ornament-sm">✦</span>
            RSVP
            <span className="wedding-ornament-sm">✦</span>
          </h2>
          <p className="wedding-rsvp-subtitle">Kindly respond at your earliest convenience</p>

          <div className="wedding-rsvp-form-wrapper">
            <RSVPForm eventId={eventId} accentColor="#c9a96e" />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="wedding-footer">
        <div className="wedding-ornament">✦ ✦ ✦</div>
        <p>We look forward to celebrating with you</p>
      </footer>
    </div>
  )
}
