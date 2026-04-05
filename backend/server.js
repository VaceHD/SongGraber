const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const db = require('./db');
const { pollStations } = require('./scraper');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: '*', // Dozvoli svim stranicama pristup API-ju tokom deploymenta
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS']
}));
app.use(express.json());

// API Rute

// Sve stanice
app.get('/api/stations', (req, res) => {
  db.all("SELECT * FROM stations", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Dodaj stanicu
app.post('/api/stations', (req, res) => {
  const { name, url } = req.body;
  if (!name || !url) return res.status(400).json({ error: 'Nedostaju podaci' });

  db.run("INSERT INTO stations (name, url) VALUES (?, ?)", [name, url], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, name, url, monitoring_active: 1 });
  });
});

// Start/Stop monitoring
app.patch('/api/stations/:id', (req, res) => {
  const { monitoring_active } = req.body;
  db.run(
    "UPDATE stations SET monitoring_active = ? WHERE id = ?",
    [monitoring_active, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    }
  );
});

// Obriši stanicu
app.delete('/api/stations/:id', (req, res) => {
  db.run("DELETE FROM stations WHERE id = ?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Sve pesme (sa filtriranjem i pretragom)
app.get('/api/songs', (req, res) => {
  const { station_id, search, from_date, to_date } = req.query;
  let query = `
    SELECT songs.*, stations.name as station_name 
    FROM songs 
    JOIN stations ON songs.station_id = stations.id
    WHERE 1=1
  `;
  const params = [];

  if (station_id) {
    query += " AND station_id = ?";
    params.push(station_id);
  }
  if (search) {
    query += " AND (artist LIKE ? OR title LIKE ?)";
    params.push(`%${search}%`, `%${search}%`);
  }
  if (from_date) {
    query += " AND timestamp >= ?";
    // Append 00:00:00 if just date is provided, though usually we can just string compare date
    params.push(from_date + " 00:00:00");
  }
  if (to_date) {
    query += " AND timestamp <= ?";
    params.push(to_date + " 23:59:59");
  }

  query += " ORDER BY timestamp DESC";

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Statistika
app.get('/api/stats', (req, res) => {
  db.get("SELECT COUNT(DISTINCT(artist || title)) as unique_songs FROM songs", (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(row);
  });
});

// Brisanje istorije
app.delete('/api/songs', (req, res) => {
  const { station_id } = req.query;
  let query = "DELETE FROM songs";
  const params = [];
  
  if (station_id) {
    query += " WHERE station_id = ?";
    params.push(station_id);
  }

  db.run(query, params, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Podešavanja
app.get('/api/settings', (req, res) => {
  db.all("SELECT * FROM settings", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const settings = {};
    rows.forEach(r => settings[r.key] = r.value);
    res.json(settings);
  });
});

let pollIntervalId = null;

function startPolling(seconds) {
  if (pollIntervalId) clearInterval(pollIntervalId);
  
  const ms = parseInt(seconds) * 1000;
  console.log(`[Polling] Pokrenuto osvežavanje svakih ${seconds} sekundi...`);
  
  // Prvi poziv odmah
  pollStations();
  
  pollIntervalId = setInterval(() => {
    console.log('[Polling] Provera novih pesama...');
    pollStations();
  }, ms);
}

// Inicijalno pokretanje polling-a
db.get("SELECT value FROM settings WHERE key = 'polling_interval'", (err, row) => {
  const seconds = row ? row.value : '15';
  startPolling(seconds);
});

// Ažuriranje na promenu podešavanja
app.post('/api/settings', (req, res) => {
  const { polling_interval } = req.body;
  db.run("UPDATE settings SET value = ? WHERE key = 'polling_interval'", [polling_interval], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    startPolling(polling_interval);
    res.json({ success: true });
  });
});

app.listen(PORT, () => {
  console.log(`Server radi na portu ${PORT}`);
});
