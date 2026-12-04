// The shared feed, logging activities, deleting, and kudos.
// GET /activities returns every athlete's activities (shared feed, by design).
const express = require('express');
const { randomUUID } = require('crypto');
const { db, nowIso } = require('../db');
const { requireAuth } = require('../auth');
const { SELECT_ACTIVITY, toActivity, getActivity } = require('../activityShape');

const router = express.Router();
router.use(requireAuth);

const NOT_FOUND = { error: 'not_found', message: 'Activity not found.' };

// GET /activities: latest 50 from all athletes.
router.get('/', (req, res) => {
  const rows = db
    .prepare(`${SELECT_ACTIVITY} ORDER BY a.activity_date DESC, a.created_at DESC LIMIT 50`)
    .all({ viewer: req.userId });
  res.json({ activities: rows.map((r) => toActivity(r, req.userId)) });
});

// GET /activities/:id
router.get('/:id', (req, res) => {
  const activity = getActivity(req.params.id, req.userId);
  if (!activity) return res.status(404).json(NOT_FOUND);
  res.json({ activity });
});

// True for a real calendar date written as YYYY-MM-DD.
function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

// POST /activities: log a run or ride as the signed-in athlete.
router.post('/', (req, res) => {
  const { sport, title, distance_km, duration_seconds, activity_date } = req.body || {};
  const cleanTitle = typeof title === 'string' ? title.trim() : '';

  const valid =
    (sport === 'run' || sport === 'ride') &&
    cleanTitle.length > 0 &&
    cleanTitle.length <= 100 &&
    typeof distance_km === 'number' && Number.isFinite(distance_km) && distance_km > 0 &&
    Number.isInteger(duration_seconds) && duration_seconds > 0 &&
    isValidDate(activity_date);

  if (!valid) {
    return res.status(400).json({
      error: 'validation_error',
      message: 'Please fill in a title, distance, and duration.',
    });
  }

  const id = randomUUID();
  db.prepare(
    `INSERT INTO activities (id, user_id, sport, title, distance_km, duration_seconds, activity_date, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, req.userId, sport, cleanTitle, distance_km, duration_seconds, activity_date, nowIso());

  res.status(201).json({ activity: getActivity(id, req.userId) });
});

// DELETE /activities/:id: owner only. Its kudos are removed too (ON DELETE CASCADE).
router.delete('/:id', (req, res) => {
  const row = db.prepare('SELECT user_id FROM activities WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json(NOT_FOUND);
  if (row.user_id !== req.userId) {
    return res.status(403).json({ error: 'forbidden', message: 'You can only delete your own activities.' });
  }
  db.prepare('DELETE FROM activities WHERE id = ?').run(req.params.id);
  res.status(204).end();
});

// The body both kudos endpoints return.
function kudosState(activityId, userId) {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM kudos WHERE activity_id = ?').get(activityId);
  const mine = db.prepare('SELECT 1 FROM kudos WHERE activity_id = ? AND user_id = ?').get(activityId, userId);
  return { activity_id: activityId, kudos_count: count, kudoed_by_me: Boolean(mine) };
}

// POST /activities/:id/kudos: idempotent, never on your own activity.
router.post('/:id/kudos', (req, res) => {
  const row = db.prepare('SELECT user_id FROM activities WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json(NOT_FOUND);
  if (row.user_id === req.userId) {
    return res.status(403).json({ error: 'own_activity', message: "You can't give kudos to your own activity." });
  }
  db.prepare('INSERT OR IGNORE INTO kudos (user_id, activity_id, created_at) VALUES (?, ?, ?)')
    .run(req.userId, req.params.id, nowIso());
  res.json(kudosState(req.params.id, req.userId));
});

// DELETE /activities/:id/kudos: idempotent take-back.
router.delete('/:id/kudos', (req, res) => {
  const row = db.prepare('SELECT 1 FROM activities WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json(NOT_FOUND);
  db.prepare('DELETE FROM kudos WHERE user_id = ? AND activity_id = ?').run(req.userId, req.params.id);
  res.json(kudosState(req.params.id, req.userId));
});

module.exports = router;
