import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import WeddingTemplate from '../templates/WeddingTemplate'
import BirthdayTemplate from '../templates/BirthdayTemplate'

export default function PublicEvent() {
  const { id } = useParams()
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchEvent()
  }, [id])

  const fetchEvent = async () => {
    try {
      const res = await fetch(`/api/events/${id}`)
      if (!res.ok) throw new Error('Event not found')
      const data = await res.json()
      setEvent(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        minHeight: '100vh', background: '#0a0a0f', color: '#8a8a9a'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: 40, height: 40, border: '3px solid rgba(167,139,250,0.2)',
            borderTopColor: '#a78bfa', borderRadius: '50%',
            animation: 'spin 0.8s linear infinite', margin: '0 auto 1rem'
          }} />
          <p>Loading event...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    )
  }

  if (error || !event) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        minHeight: '100vh', background: '#0a0a0f', color: '#f0f0f5',
        flexDirection: 'column', gap: '1rem'
      }}>
        <h1 style={{ fontSize: '3rem', opacity: 0.2 }}>404</h1>
        <h2>Event Not Found</h2>
        <p style={{ color: '#8a8a9a' }}>This event may have been removed or the link is incorrect.</p>
      </div>
    )
  }

  // Route to the correct template
  const templateId = event.template_id || event.type || 'wedding'

  if (templateId === 'birthday') {
    return <BirthdayTemplate event={event} eventId={id} />
  }

  // Default to wedding
  return <WeddingTemplate event={event} eventId={id} />
}
