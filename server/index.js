import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import { getDb, saveDb } from './db.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// ── Auth middleware for admin routes ──
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.adminPassword = authHeader.split(' ')[1];
  next();
}

// ── Login check ──
app.post('/api/admin/login', async (req, res) => {
  const { password } = req.body;
  const db = await getDb();
  // For MVP, we use a single master password
  const MASTER_PASSWORD = 'admin123';
  if (password === MASTER_PASSWORD) {
    return res.json({ success: true, token: MASTER_PASSWORD });
  }
  return res.status(401).json({ error: 'Invalid password' });
});

// ── Get all events (admin) ──
app.get('/api/events', async (req, res) => {
  const db = await getDb();
  const events = db.exec('SELECT * FROM events ORDER BY created_at DESC');
  if (!events.length) return res.json([]);

  const columns = events[0].columns;
  const rows = events[0].values.map(row => {
    const obj = {};
    columns.forEach((col, i) => obj[col] = row[i]);
    return obj;
  });

  // Attach guest counts
  for (const event of rows) {
    const countResult = db.exec(`SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'attending' THEN 1 ELSE 0 END) as attending,
      SUM(CASE WHEN status = 'declined' THEN 1 ELSE 0 END) as declined,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending
    FROM guests WHERE event_id = '${event.id}'`);
    if (countResult.length) {
      const vals = countResult[0].values[0];
      event.guest_counts = {
        total: vals[0] || 0,
        attending: vals[1] || 0,
        declined: vals[2] || 0,
        pending: vals[3] || 0
      };
    } else {
      event.guest_counts = { total: 0, attending: 0, declined: 0, pending: 0 };
    }
  }

  res.json(rows);
});

// ── Create event ──
app.post('/api/events', async (req, res) => {
  const db = await getDb();
  const id = uuidv4().slice(0, 8);
  const {
    title, type, event_date, event_time, location, venue_name,
    description, host_names, template_id, cover_message, additional_info
  } = req.body;

  db.run(`INSERT INTO events (id, title, type, event_date, event_time, location, venue_name, description, host_names, template_id, cover_message, additional_info)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
    id, title || 'Untitled Event', type || 'wedding', event_date || '', event_time || '',
    location || '', venue_name || '', description || '', host_names || '',
    template_id || 'wedding', cover_message || '', additional_info || ''
  ]);
  saveDb();

  res.json({ id, message: 'Event created' });
});

// ── Get single event (public) ──
app.get('/api/events/:id', async (req, res) => {
  const db = await getDb();
  const result = db.exec(`SELECT * FROM events WHERE id = '${req.params.id}'`);

  if (!result.length || !result[0].values.length) {
    return res.status(404).json({ error: 'Event not found' });
  }

  const columns = result[0].columns;
  const row = result[0].values[0];
  const event = {};
  columns.forEach((col, i) => event[col] = row[i]);

  // Get guest counts
  const countResult = db.exec(`SELECT 
    COUNT(*) as total,
    SUM(CASE WHEN status = 'attending' THEN 1 ELSE 0 END) as attending,
    SUM(CASE WHEN status = 'declined' THEN 1 ELSE 0 END) as declined,
    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending
  FROM guests WHERE event_id = '${req.params.id}'`);
  if (countResult.length) {
    const vals = countResult[0].values[0];
    event.guest_counts = {
      total: vals[0] || 0,
      attending: vals[1] || 0,
      declined: vals[2] || 0,
      pending: vals[3] || 0
    };
  }

  res.json(event);
});

// ── Update event ──
app.put('/api/events/:id', async (req, res) => {
  const db = await getDb();
  const {
    title, type, event_date, event_time, location, venue_name,
    description, host_names, template_id, cover_message, additional_info
  } = req.body;

  db.run(`UPDATE events SET 
    title = ?, type = ?, event_date = ?, event_time = ?, location = ?, venue_name = ?,
    description = ?, host_names = ?, template_id = ?, cover_message = ?, additional_info = ?,
    updated_at = datetime('now')
    WHERE id = ?`, [
    title, type, event_date, event_time, location, venue_name,
    description, host_names, template_id, cover_message, additional_info,
    req.params.id
  ]);
  saveDb();
  res.json({ message: 'Event updated' });
});

// ── Delete event ──
app.delete('/api/events/:id', async (req, res) => {
  const db = await getDb();
  db.run(`DELETE FROM guests WHERE event_id = '${req.params.id}'`);
  db.run(`DELETE FROM events WHERE id = '${req.params.id}'`);
  saveDb();
  res.json({ message: 'Event deleted' });
});

// ── Submit RSVP (public) ──
app.post('/api/events/:id/rsvp', async (req, res) => {
  const db = await getDb();
  const { name, email, phone, status, plus_ones, dietary_notes, message } = req.body;

  if (!name || !status) {
    return res.status(400).json({ error: 'Name and status are required' });
  }

  const id = uuidv4().slice(0, 8);
  db.run(`INSERT INTO guests (id, event_id, name, email, phone, status, plus_ones, dietary_notes, message, responded_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`, [
    id, req.params.id, name, email || '', phone || '',
    status, plus_ones || 0, dietary_notes || '', message || ''
  ]);
  saveDb();

  res.json({ message: 'RSVP submitted successfully' });
});

// ── Get guests for event (admin) ──
app.get('/api/events/:id/guests', async (req, res) => {
  const db = await getDb();
  const result = db.exec(`SELECT * FROM guests WHERE event_id = '${req.params.id}' ORDER BY created_at DESC`);
  if (!result.length) return res.json([]);

  const columns = result[0].columns;
  const rows = result[0].values.map(row => {
    const obj = {};
    columns.forEach((col, i) => obj[col] = row[i]);
    return obj;
  });
  res.json(rows);
});

// ── Delete guest ──
app.delete('/api/guests/:id', async (req, res) => {
  const db = await getDb();
  db.run(`DELETE FROM guests WHERE id = '${req.params.id}'`);
  saveDb();
  res.json({ message: 'Guest removed' });
});

// ── Export guests to CSV ──
app.get('/api/events/:id/export', async (req, res) => {
  const db = await getDb();

  // Get event info
  const eventResult = db.exec(`SELECT title FROM events WHERE id = '${req.params.id}'`);
  const eventTitle = eventResult.length ? eventResult[0].values[0][0] : 'event';

  const result = db.exec(`SELECT name, email, phone, status, plus_ones, dietary_notes, message, responded_at FROM guests WHERE event_id = '${req.params.id}' ORDER BY created_at DESC`);

  let csv = 'Name,Email,Phone,Status,Plus Ones,Dietary Notes,Message,Responded At\n';
  if (result.length) {
    for (const row of result[0].values) {
      csv += row.map(val => `"${(val || '').toString().replace(/"/g, '""')}"`).join(',') + '\n';
    }
  }

  const safeName = eventTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="${safeName}_guests.csv"`);
  res.send(csv);
});

// ── Start server ──
app.listen(PORT, () => {
  console.log(`🚀 RSVP API server running on http://localhost:${PORT}`);
});
