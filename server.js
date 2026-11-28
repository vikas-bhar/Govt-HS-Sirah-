const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT = __dirname;

const BLOCKED_FILES = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/make_magazine.py',
  '/schema.sql',
  '/seed.sql',
  '/metadata.json'
]);

app.use((req, res, next) => {
  if (BLOCKED_FILES.has(req.path)) {
    return res.status(404).send('Not found');
  }
  next();
});

// Imported assets live at the repository root while HTML/JS reference assets/*
app.use('/assets', express.static(ROOT));
app.use(express.static(ROOT));

app.get('/', (req, res) => {
  res.sendFile(path.join(ROOT, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`PM Shri High School Sirah server listening on http://${HOST}:${PORT}`);
});
