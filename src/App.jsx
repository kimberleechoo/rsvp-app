import { Routes, Route, Navigate } from 'react-router-dom'
import { useState } from 'react'
import LoginPage from './pages/LoginPage'
import AdminDashboard from './pages/AdminDashboard'
import CreateEvent from './pages/CreateEvent'
import EventDetails from './pages/EventDetails'
import PublicEvent from './pages/PublicEvent'

function App() {
  const [token, setToken] = useState(localStorage.getItem('rsvp_token') || null)

  const handleLogin = (newToken) => {
    localStorage.setItem('rsvp_token', newToken)
    setToken(newToken)
  }

  const handleLogout = () => {
    localStorage.removeItem('rsvp_token')
    setToken(null)
  }

  return (
    <Routes>
      {/* Public RSVP page — no auth needed */}
      <Route path="/e/:id" element={<PublicEvent />} />

      {/* Admin routes */}
      <Route
        path="/admin/login"
        element={
          token ? <Navigate to="/admin" replace /> : <LoginPage onLogin={handleLogin} />
        }
      />
      <Route
        path="/admin"
        element={
          token ? <AdminDashboard token={token} onLogout={handleLogout} /> : <Navigate to="/admin/login" replace />
        }
      />
      <Route
        path="/admin/event/new"
        element={
          token ? <CreateEvent token={token} onLogout={handleLogout} /> : <Navigate to="/admin/login" replace />
        }
      />
      <Route
        path="/admin/event/:id"
        element={
          token ? <EventDetails token={token} onLogout={handleLogout} /> : <Navigate to="/admin/login" replace />
        }
      />

      {/* Default redirect */}
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  )
}

export default App
