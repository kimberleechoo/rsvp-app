import { useState } from 'react'

export default function RSVPForm({ eventId, accentColor = '#a78bfa', style = {} }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    status: '',
    plus_ones: 0,
    dietary_notes: '',
    message: ''
  })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const updateField = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.status) {
      setError('Please enter your name and select your attendance.')
      return
    }
    setSubmitting(true)
    setError('')

    try {
      const res = await fetch(`/api/events/${eventId}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      if (res.ok) {
        setSubmitted(true)
      } else {
        const data = await res.json()
        setError(data.error || 'Failed to submit RSVP')
      }
    } catch {
      setError('Unable to connect. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '3rem 2rem',
        ...style
      }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
          {form.status === 'attending' ? '🎉' : '💌'}
        </div>
        <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
          {form.status === 'attending' ? 'See You There!' : 'Thanks for Letting Us Know'}
        </h3>
        <p style={{ opacity: 0.7 }}>
          {form.status === 'attending'
            ? "We're so excited to celebrate with you!"
            : "We'll miss you! Thank you for responding."}
        </p>
      </div>
    )
  }

  const inputStyle = {
    width: '100%',
    padding: '0.75rem 1rem',
    background: 'rgba(255,255,255,0.08)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '10px',
    color: 'inherit',
    fontFamily: 'inherit',
    fontSize: '0.95rem',
    outline: 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s',
  }

  const labelStyle = {
    display: 'block',
    fontSize: '0.82rem',
    fontWeight: 500,
    marginBottom: '0.3rem',
    opacity: 0.7,
    textTransform: 'uppercase',
    letterSpacing: '0.04em'
  }

  return (
    <form onSubmit={handleSubmit} style={{ ...style }} id="rsvp-form">
      {error && (
        <div style={{
          background: 'rgba(248,113,113,0.15)',
          border: '1px solid rgba(248,113,113,0.3)',
          color: '#f87171',
          padding: '0.6rem 1rem',
          borderRadius: '10px',
          fontSize: '0.87rem',
          marginBottom: '1rem'
        }}>
          {error}
        </div>
      )}

      {/* Name */}
      <div style={{ marginBottom: '1.25rem' }}>
        <label style={labelStyle}>Your Name *</label>
        <input
          id="rsvp-name"
          style={inputStyle}
          placeholder="Enter your full name"
          value={form.name}
          onChange={e => updateField('name', e.target.value)}
          required
        />
      </div>

      {/* Email & Phone */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
        <div>
          <label style={labelStyle}>Email</label>
          <input
            id="rsvp-email"
            type="email"
            style={inputStyle}
            placeholder="your@email.com"
            value={form.email}
            onChange={e => updateField('email', e.target.value)}
          />
        </div>
        <div>
          <label style={labelStyle}>Phone</label>
          <input
            id="rsvp-phone"
            type="tel"
            style={inputStyle}
            placeholder="+65 9123 4567"
            value={form.phone}
            onChange={e => updateField('phone', e.target.value)}
          />
        </div>
      </div>

      {/* Attendance */}
      <div style={{ marginBottom: '1.25rem' }}>
        <label style={labelStyle}>Will you attend? *</label>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          {[
            { value: 'attending', label: '✓ Joyfully Accept', emoji: '🎉' },
            { value: 'declined', label: '✗ Regretfully Decline', emoji: '😢' }
          ].map(option => (
            <button
              key={option.value}
              type="button"
              onClick={() => updateField('status', option.value)}
              style={{
                flex: 1,
                padding: '0.85rem',
                borderRadius: '10px',
                border: form.status === option.value
                  ? `2px solid ${accentColor}`
                  : '2px solid rgba(255,255,255,0.1)',
                background: form.status === option.value
                  ? `${accentColor}22`
                  : 'rgba(255,255,255,0.04)',
                color: 'inherit',
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: '0.9rem',
                fontWeight: 500,
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem'
              }}
              id={`rsvp-${option.value}`}
            >
              {option.emoji} {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Plus ones (only if attending) */}
      {form.status === 'attending' && (
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={labelStyle}>Additional Guests</label>
          <select
            id="rsvp-plus-ones"
            style={{ ...inputStyle, appearance: 'none' }}
            value={form.plus_ones}
            onChange={e => updateField('plus_ones', parseInt(e.target.value))}
          >
            {[0, 1, 2, 3, 4, 5].map(n => (
              <option key={n} value={n} style={{ background: '#1a1a2e' }}>
                {n === 0 ? 'Just me' : `+${n} guest${n > 1 ? 's' : ''}`}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Dietary Notes */}
      {form.status === 'attending' && (
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={labelStyle}>Dietary Requirements</label>
          <input
            id="rsvp-dietary"
            style={inputStyle}
            placeholder="Vegetarian, halal, allergies..."
            value={form.dietary_notes}
            onChange={e => updateField('dietary_notes', e.target.value)}
          />
        </div>
      )}

      {/* Message */}
      <div style={{ marginBottom: '1.5rem' }}>
        <label style={labelStyle}>Leave a message</label>
        <textarea
          id="rsvp-message"
          style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }}
          placeholder="Share your wishes or a note..."
          value={form.message}
          onChange={e => updateField('message', e.target.value)}
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={submitting}
        style={{
          width: '100%',
          padding: '0.9rem',
          background: `linear-gradient(135deg, ${accentColor}, ${accentColor}cc)`,
          color: 'white',
          border: 'none',
          borderRadius: '12px',
          fontSize: '1rem',
          fontWeight: 600,
          fontFamily: 'inherit',
          cursor: submitting ? 'not-allowed' : 'pointer',
          opacity: submitting ? 0.7 : 1,
          transition: 'all 0.2s',
          boxShadow: `0 4px 20px ${accentColor}44`
        }}
        id="rsvp-submit"
      >
        {submitting ? 'Submitting...' : 'Send RSVP'}
      </button>
    </form>
  )
}
