// GET /me/activities: only the signed-in athlete's activities, plus simple totals.
const express = require('express');
const { db } = require('../db');
const { requireAuth } = require('../auth');
const { SELECT_ACTIVITY, toActivity } = require('../activityShape');

const router = express.Router();

router.get('/activities', requireAuth, (req, res) => {
  const rows = db
    .prepare(`${SELECT_ACTIVITY} WHERE a.user_id = @viewer ORDER BY a.activity_date DESC, a.created_at DESC`)
    .all({ viewer: req.userId });

  const total = rows.reduce((sum, r) => sum + r.distance_km, 0);
  res.json({
    activities: rows.map((r) => toActivity(r, req.userId)),
    stats: { activity_count: rows.length, total_distance_km: Math.round(total * 10) / 10 },
  });
});

module.exports = router;
