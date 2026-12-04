# Recipe Collection CRUD App

A three-layer learning project: an Express REST API, an HTML/JavaScript
frontend, and a SQLite database created locally at runtime.

## Run the application

Use Node.js with the built-in `node:sqlite` module (Node.js 22.5 or later):

```bash
cd recipe-app
npm install
node server.js
```

Then open `http://localhost:3000`. The server creates `recipes.db` on first run;
the local database is intentionally not tracked. Sequence-diagram source and
rendered project pages are in `recipe-app/Diagramms of sequences/` and `render/`.
