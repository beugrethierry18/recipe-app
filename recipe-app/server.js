const express = require('express');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const app = express();
const PORT = 3000;

const db = new DatabaseSync('recipes.db');
db.exec(`
  CREATE TABLE IF NOT EXISTS recipes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    ingredients TEXT NOT NULL,
    instructions TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// CREATE
app.post('/api/recipes', (req, res) => {
  const { title, ingredients, instructions } = req.body;
  if (!title || !ingredients || !instructions) {
    return res.status(400).json({ error: 'title, ingredients et instructions sont requis' });
  }
  const result = db
    .prepare('INSERT INTO recipes (title, ingredients, instructions) VALUES (?, ?, ?)')
    .run(title, ingredients, instructions);
  const recipe = db.prepare('SELECT * FROM recipes WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(recipe);
});

// READ all
app.get('/api/recipes', (req, res) => {
  res.json(db.prepare('SELECT * FROM recipes ORDER BY created_at DESC').all());
});

// READ one
app.get('/api/recipes/:id', (req, res) => {
  const recipe = db.prepare('SELECT * FROM recipes WHERE id = ?').get(req.params.id);
  if (!recipe) return res.status(404).json({ error: 'Recette introuvable' });
  res.json(recipe);
});

// UPDATE
app.put('/api/recipes/:id', (req, res) => {
  const { title, ingredients, instructions } = req.body;
  const existing = db.prepare('SELECT * FROM recipes WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Recette introuvable' });
  db.prepare('UPDATE recipes SET title = ?, ingredients = ?, instructions = ? WHERE id = ?')
    .run(title, ingredients, instructions, req.params.id);
  res.json(db.prepare('SELECT * FROM recipes WHERE id = ?').get(req.params.id));
});

// DELETE
app.delete('/api/recipes/:id', (req, res) => {
  const result = db.prepare('DELETE FROM recipes WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Recette introuvable' });
  res.status(204).end();
});

app.listen(PORT, () => console.log(`Serveur démarré sur http://localhost:${PORT}`));
