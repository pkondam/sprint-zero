// Stridely API. Run with: node index.js  (port 3001)
const express = require('express');
const cors = require('cors');
const { createSchema } = require('./db');

createSchema(); // tables are created on start, so no manual migration step

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.use('/auth', require('./routes/auth'));
app.use('/activities', require('./routes/activities'));
app.use('/me', require('./routes/me'));

// Unknown routes
app.use((req, res) => {
  res.status(404).json({ error: 'not_found', message: 'Not found.' });
});

// Anything that throws ends up here.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'validation_error', message: 'Request body must be valid JSON.' });
  }
  console.error(err);
  res.status(500).json({ error: 'server_error', message: 'Something went wrong.' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Stridely API running on http://localhost:${PORT}`);
});
