// Builds the Activity response object exactly as docs/api-contract.md defines it.
// Never exposes user_id: ownership shows up only as is_mine and the athlete object.
const { db } = require('./db');

// Shared SELECT used by every activity query. "?" #1 is the viewer's user id.
const SELECT_ACTIVITY = `
  SELECT a.*, u.name AS athlete_name,
    (SELECT COUNT(*) FROM kudos k WHERE k.activity_id = a.id) AS kudos_count,
    EXISTS (SELECT 1 FROM kudos k WHERE k.activity_id = a.id AND k.user_id = @viewer) AS kudoed_by_me
  FROM activities a
  JOIN users u ON u.id = a.user_id
`;

function toActivity(row, viewerId) {
  const isRun = row.sport === 'run';
  return {
    id: row.id,
    athlete: { id: row.user_id, name: row.athlete_name },
    sport: row.sport,
    title: row.title,
    distance_km: row.distance_km,
    duration_seconds: row.duration_seconds,
    activity_date: row.activity_date,
    pace_seconds_per_km: isRun ? Math.round(row.duration_seconds / row.distance_km) : null,
    speed_kmh: isRun ? null : Math.round((row.distance_km / (row.duration_seconds / 3600)) * 10) / 10,
    kudos_count: row.kudos_count,
    kudoed_by_me: row.kudoed_by_me === 1,
    is_mine: row.user_id === viewerId,
    created_at: row.created_at,
  };
}

function getActivity(id, viewerId) {
  const row = db.prepare(`${SELECT_ACTIVITY} WHERE a.id = @id`).get({ id, viewer: viewerId });
  return row ? toActivity(row, viewerId) : null;
}

module.exports = { SELECT_ACTIVITY, toActivity, getActivity };
