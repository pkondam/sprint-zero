// POST /auth/signup, POST /auth/login, GET /auth/me
const express = require('express');
const bcrypt = require('bcryptjs');
const { randomUUID } = require('crypto');
const { db, nowIso } = require('../db');
const { signToken, requireAuth, unauthorized } = require('../auth');

const router = express.Router();

// The public user shape: never includes password_hash.
function publicUser(u) {
  return { id: u.id, name: u.name, email: u.email, created_at: u.created_at };
}

function cleanEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

router.post('/signup', (req, res) => {
  const body = req.body || {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = cleanEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';

  if (!name || !email || !email.includes('@') || password.length < 8) {
    return res.status(400).json({
      error: 'validation_error',
      message: 'Name, email, and a password of at least 8 characters are required.',
    });
  }

  if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) {
    return res.status(409).json({ error: 'email_taken', message: 'An account with this email already exists.' });
  }

  const user = { id: randomUUID(), name, email, created_at: nowIso() };
  db.prepare(
    'INSERT INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(user.id, user.name, user.email, bcrypt.hashSync(password, 10), user.created_at);

  res.status(201).json({ access_token: signToken(user), user: publicUser(user) });
});

router.post('/login', (req, res) => {
  const body = req.body || {};
  const email = cleanEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'invalid_credentials', message: 'Invalid email or password.' });
  }

  res.json({ access_token: signToken(user), user: publicUser(user) });
});

router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId);
  // A valid token for a user that no longer exists (e.g. after re-seeding) counts as logged out.
  if (!user) return unauthorized(res);
  res.json({ user: publicUser(user) });
});

module.exports = router;
