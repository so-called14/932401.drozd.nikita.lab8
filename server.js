const express = require('express');
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 8000;

const dbDir = path.join(__dirname, 'db');
if (!fs.existsSync(dbDir)) 
  fs.mkdirSync(dbDir);

const db = new Database(path.join(dbDir, 'gallery.db'));
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS albums (
    id   INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS photos (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    album_id   INTEGER NOT NULL REFERENCES albums(id) ON DELETE CASCADE,
    filename   TEXT NOT NULL,
    caption    TEXT DEFAULT '',
    tags       TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/albums', (req, res) => {
  res.json(db.prepare('SELECT id, name FROM albums ORDER BY id').all());
});

app.post('/api/albums', (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) 
    return res.status(400).json({ error: 'name required' });

  const info = db.prepare('INSERT INTO albums (name) VALUES (?)').run(name.trim());
  res.status(201).json({ id: info.lastInsertRowid, name: name.trim() });
});

app.put('/api/albums/:id', (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) 
    return res.status(400).json({ error: 'name required' });

  const info = db.prepare('UPDATE albums SET name=? WHERE id=?').run(name.trim(), req.params.id);
  if (info.changes === 0) 
    return res.status(404).json({ error: 'not found' });

  res.json({ id: Number(req.params.id), name: name.trim() });
});

app.delete('/api/albums/:id', (req, res) => {
  const info = db.prepare('DELETE FROM albums WHERE id=?').run(req.params.id);
  if (info.changes === 0) 
    return res.status(404).json({ error: 'not found' });

  res.status(204).end();
});

app.get('/api/photos', (req, res) => {
  const { album, tag, sort = 'desc', page = 1, perPage = 8 } = req.query;

  let sql = 'SELECT * FROM photos WHERE 1=1';
  const params = [];

  if (album) {
    sql += ' AND album_id = ?';
    params.push(Number(album));
  }
  if (tag) {
    sql += " AND lower(tags) LIKE ?";
    params.push(`%${tag.trim().toLowerCase()}%`);
  }

  sql += ` ORDER BY created_at ${sort === 'asc' ? 'ASC' : 'DESC'}`;

  const all = db.prepare(sql).all(...params);
  const total = all.length;
  const totalPages = Math.max(1, Math.ceil(total / Number(perPage)));
  const p = Math.min(Math.max(1, Number(page)), totalPages);
  const items = all.slice((p - 1) * Number(perPage), p * Number(perPage));

  res.json({ items, total, page: p, totalPages });
});

app.get('/api/photos/:id', (req, res) => {
  const photo = db.prepare('SELECT * FROM photos WHERE id=?').get(req.params.id);
  if (!photo) 
    return res.status(404).json({ error: 'not found' });

  res.json(photo);
});

app.post('/api/photos', (req, res) => {
  const { album_id, filename, caption = '', tags = '' } = req.body;
  if (!album_id || !filename)
    return res.status(400).json({ error: 'album_id and filename required' });

  const info = db
    .prepare('INSERT INTO photos (album_id, filename, caption, tags) VALUES (?,?,?,?)')
    .run(Number(album_id), filename.trim(), caption.trim(), tags.trim());

  res.status(201).json(db.prepare('SELECT * FROM photos WHERE id=?').get(info.lastInsertRowid));
});

app.put('/api/photos/:id', (req, res) => {
  const { album_id, filename, caption = '', tags = '' } = req.body;
  const info = db
    .prepare('UPDATE photos SET album_id=?, filename=?, caption=?, tags=? WHERE id=?')
    .run(Number(album_id), filename.trim(), caption.trim(), tags.trim(), req.params.id);

  if (info.changes === 0) 
    return res.status(404).json({ error: 'not found' });

  res.json(db.prepare('SELECT * FROM photos WHERE id=?').get(req.params.id));
});

app.delete('/api/photos/:id', (req, res) => {
  const info = db.prepare('DELETE FROM photos WHERE id=?').run(req.params.id);
  if (info.changes === 0) 
    return res.status(404).json({ error: 'not found' });
  
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`Сервер: http://localhost:${PORT}`);
});