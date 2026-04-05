const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'songs.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Tabela za stanice
  db.run(`CREATE TABLE IF NOT EXISTS stations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    url TEXT NOT NULL,
    monitoring_active INTEGER DEFAULT 1,
    last_monitored DATETIME
  )`);

  // Tabela za pesme
  db.run(`CREATE TABLE IF NOT EXISTS songs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    station_id INTEGER,
    artist TEXT,
    title TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(station_id) REFERENCES stations(id)
  )`);

  // Tabela za podešavanja
  db.run(`CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  )`);

  // Podrazumevani interval: 15 sekundi
  db.run(`INSERT OR IGNORE INTO settings (key, value) VALUES ('polling_interval', '15')`);
});

module.exports = db;
