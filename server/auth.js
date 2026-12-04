// Token helpers and the "you must be logged in" middleware.
const jwt = require('jsonwebtoken');
const { db } = require('./db');

const JWT_SECRET = process.env.JWT_SECRET || 'sprint-zero-dev-secret';

function signToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: '7d',
  });
}

// Verifies "Authorization: Bearer <token>" and sets req.userId.
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return unauthorized(res);
  try {
    const payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    // The account must still exist (re-running the seed replaces the demo athletes).
    if (!db.prepare('SELECT 1 FROM users WHERE id = ?').get(payload.sub)) return unauthorized(res);
    req.userId = payload.sub;
    next();
  } catch {
    unauthorized(res);
  }
}

function unauthorized(res) {
  res.status(401).json({ error: 'unauthorized', message: 'Please log in.' });
}

module.exports = { signToken, requireAuth, unauthorized };
