// API integration tests for Stridely, against docs/api-contract.md.
// Needs the API running on port 3001 and a fresh seed (node seed.js).
// Run with: node tests/integration.test.js
const BASE = 'http://localhost:3001';
let passed = 0;
let failed = 0;

async function call(method, path, { token, body } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(BASE + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

function check(name, cond, detail) {
  if (cond) { passed++; console.log(`PASS  ${name}`); }
  else { failed++; console.log(`FAIL  ${name}${detail ? ` -> ${JSON.stringify(detail)}` : ''}`); }
}

const isErr = (b, code, msg) => b && b.error === code && b.message === msg && Object.keys(b).length === 2;
const ACTIVITY_KEYS = ['id', 'athlete', 'sport', 'title', 'distance_km', 'duration_seconds', 'activity_date',
  'pace_seconds_per_km', 'speed_kmh', 'kudos_count', 'kudoed_by_me', 'is_mine', 'created_at'].sort().join(',');
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

(async () => {
  const email = `qa-api-${Date.now()}@example.com`;

  // Signup
  let r = await call('POST', '/auth/signup', { body: { name: 'Jonah Whitfield', email: `  ${email.toUpperCase()} `, password: 'easy-pace-99' } });
  check('signup 201', r.status === 201, r);
  check('signup shape {access_token, user}', r.body?.access_token && Object.keys(r.body.user || {}).sort().join(',') === 'created_at,email,id,name', r.body);
  check('signup lowercases + trims email', r.body?.user?.email === email, r.body?.user);
  check('signup ids/timestamps format', UUID.test(r.body?.user?.id) && ISO.test(r.body?.user?.created_at), r.body?.user);
  const newToken = r.body?.access_token;

  r = await call('POST', '/auth/signup', { body: { name: 'Jonah Again', email, password: 'easy-pace-99' } });
  check('signup duplicate 409 email_taken', r.status === 409 && isErr(r.body, 'email_taken', 'An account with this email already exists.'), r);

  const badMsg = 'Name, email, and a password of at least 8 characters are required.';
  r = await call('POST', '/auth/signup', { body: { name: 'X', email: 'x@example.com', password: 'short' } });
  check('signup short password 400', r.status === 400 && isErr(r.body, 'validation_error', badMsg), r);
  r = await call('POST', '/auth/signup', { body: { name: '  ', email: 'y@example.com', password: 'longenough' } });
  check('signup blank name 400', r.status === 400 && isErr(r.body, 'validation_error', badMsg), r);
  r = await call('POST', '/auth/signup', { body: { name: 'Y', email: 'no-at-sign', password: 'longenough' } });
  check('signup email without @ 400', r.status === 400 && isErr(r.body, 'validation_error', badMsg), r);

  // Login
  r = await call('POST', '/auth/login', { body: { email: 'maya.okafor@example.com', password: 'riverloop2026' } });
  check('login Maya 200', r.status === 200 && r.body?.access_token && r.body?.user?.name === 'Maya Okafor', r);
  check('login user has no password_hash', r.body?.user && !('password_hash' in r.body.user), r.body?.user);
  const maya = r.body?.access_token;
  const mayaId = r.body?.user?.id;

  r = await call('POST', '/auth/login', { body: { email: 'maya.okafor@example.com', password: 'wrong-password' } });
  check('login wrong password 401', r.status === 401 && isErr(r.body, 'invalid_credentials', 'Invalid email or password.'), r);
  r = await call('POST', '/auth/login', { body: { email: 'nobody@example.com', password: 'riverloop2026' } });
  check('login unknown email 401 same message', r.status === 401 && isErr(r.body, 'invalid_credentials', 'Invalid email or password.'), r);

  r = await call('POST', '/auth/login', { body: { email: 'daniel.brooks@example.com', password: 'riverloop2026' } });
  const daniel = r.body?.access_token;

  // /auth/me
  const unauth = (b) => isErr(b, 'unauthorized', 'Please log in.');
  r = await call('GET', '/auth/me');
  check('/auth/me no token 401', r.status === 401 && unauth(r.body), r);
  r = await call('GET', '/auth/me', { token: 'expired' });
  check('/auth/me invalid token 401', r.status === 401 && unauth(r.body), r);
  r = await call('GET', '/auth/me', { token: maya });
  check('/auth/me 200 {user}', r.status === 200 && r.body?.user?.email === 'maya.okafor@example.com', r);
  for (const [m, p] of [['GET', '/activities'], ['GET', '/me/activities'], ['POST', '/activities'], ['POST', '/activities/x/kudos']]) {
    r = await call(m, p);
    check(`${m} ${p} no token 401`, r.status === 401 && unauth(r.body), r);
  }

  // Feed
  r = await call('GET', '/activities', { token: maya });
  const feed = r.body?.activities || [];
  check('feed 200 with activities', r.status === 200 && feed.length >= 15, { status: r.status, n: feed.length });
  const athletes = new Set(feed.map((a) => a.athlete.name));
  check('feed contains other athletes (shared feed)', athletes.size >= 5 && athletes.has('Daniel Brooks'), [...athletes]);
  check('feed activity shape exact', feed.every((a) => Object.keys(a).sort().join(',') === ACTIVITY_KEYS && !('user_id' in a)), Object.keys(feed[0] || {}));
  const sorted = feed.every((a, i) => i === 0 || feed[i - 1].activity_date > a.activity_date ||
    (feed[i - 1].activity_date === a.activity_date && feed[i - 1].created_at >= a.created_at));
  check('feed ordered by date desc, created_at desc', sorted);
  check('feed is_mine matches athlete', feed.every((a) => a.is_mine === (a.athlete.id === mayaId)));

  // Create
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`; // local date, like the UI
  r = await call('POST', '/activities', { token: maya, body: { sport: 'run', title: '  Foggy river loop  ', distance_km: 7.2, duration_seconds: 2295, activity_date: today } });
  const run = r.body?.activity;
  check('POST /activities run 201', r.status === 201 && run, r);
  check('created run fields', run && run.title === 'Foggy river loop' && run.kudos_count === 0 && run.kudoed_by_me === false && run.is_mine === true, run);
  check('run pace 2295/7.2 = 319, speed null', run?.pace_seconds_per_km === 319 && run?.speed_kmh === null, run);
  check('created activity shape exact', run && Object.keys(run).sort().join(',') === ACTIVITY_KEYS, run);

  r = await call('POST', '/activities', { token: maya, body: { sport: 'ride', title: 'Ridge Road test ride', distance_km: 40, duration_seconds: 4800, activity_date: today } });
  const ride = r.body?.activity;
  check('ride speed 40/(4800/3600) = 30.0, pace null', r.status === 201 && ride?.speed_kmh === 30 && ride?.pace_seconds_per_km === null, ride);
  r = await call('POST', '/activities', { token: maya, body: { sport: 'ride', title: 'Odd ride', distance_km: 18.5, duration_seconds: 3120, activity_date: today } });
  check('ride speed 18.5 km / 3120 s = 21.3', r.body?.activity?.speed_kmh === 21.3, r.body?.activity);
  const oddRideId = r.body?.activity?.id;

  r = await call('GET', '/activities', { token: daniel });
  check('new activity appears at top of Daniel\'s feed', r.body?.activities?.some((a) => a.id === run?.id && a.is_mine === false), null);

  const vMsg = 'Please fill in a title, distance, and duration.';
  const base = { sport: 'run', title: 'Valid', distance_km: 5, duration_seconds: 1500, activity_date: today };
  const invalids = {
    'bad sport': { sport: 'swim' },
    'blank title': { title: '   ' },
    'title > 100 chars': { title: 'x'.repeat(101) },
    'distance 0': { distance_km: 0 },
    'distance string': { distance_km: '5' },
    'duration non-integer': { duration_seconds: 12.5 },
    'duration 0': { duration_seconds: 0 },
    'bad date': { activity_date: '2026-02-30' },
    'date wrong format': { activity_date: '30/11/2026' },
  };
  for (const [label, patch] of Object.entries(invalids)) {
    r = await call('POST', '/activities', { token: maya, body: { ...base, ...patch } });
    check(`POST /activities 400 (${label}) exact message`, r.status === 400 && isErr(r.body, 'validation_error', vMsg), r);
  }

  // GET one
  r = await call('GET', `/activities/${run?.id}`, { token: daniel });
  check('GET /activities/:id 200 {activity}', r.status === 200 && r.body?.activity?.id === run?.id, r);
  r = await call('GET', '/activities/00000000-0000-4000-8000-000000000000', { token: maya });
  check('GET /activities/:id unknown 404', r.status === 404 && isErr(r.body, 'not_found', 'Activity not found.'), r);

  // Kudos
  const other = feed.find((a) => !a.is_mine && !a.kudoed_by_me);
  const before = other.kudos_count;
  r = await call('POST', `/activities/${other.id}/kudos`, { token: maya });
  check('kudos POST #1 200, count +1', r.status === 200 && r.body?.kudos_count === before + 1 && r.body?.kudoed_by_me === true && r.body?.activity_id === other.id, r);
  check('kudos body exact keys', r.body && Object.keys(r.body).sort().join(',') === 'activity_id,kudoed_by_me,kudos_count', r.body);
  r = await call('POST', `/activities/${other.id}/kudos`, { token: maya });
  check('kudos POST #2 200, count unchanged (idempotent)', r.status === 200 && r.body?.kudos_count === before + 1 && r.body?.kudoed_by_me === true, r);
  r = await call('GET', `/activities/${other.id}`, { token: maya });
  check('kudoed_by_me true on refetch', r.body?.activity?.kudoed_by_me === true && r.body?.activity?.kudos_count === before + 1, r.body);
  r = await call('DELETE', `/activities/${other.id}/kudos`, { token: maya });
  check('kudos DELETE 200 new count', r.status === 200 && r.body?.kudos_count === before && r.body?.kudoed_by_me === false, r);
  r = await call('DELETE', `/activities/${other.id}/kudos`, { token: maya });
  check('kudos DELETE again 200 unchanged', r.status === 200 && r.body?.kudos_count === before, r);
  r = await call('POST', `/activities/${run.id}/kudos`, { token: maya });
  check('kudos own activity 403 own_activity', r.status === 403 && isErr(r.body, 'own_activity', "You can't give kudos to your own activity."), r);
  r = await call('POST', '/activities/00000000-0000-4000-8000-000000000000/kudos', { token: maya });
  check('kudos unknown activity 404', r.status === 404 && isErr(r.body, 'not_found', 'Activity not found.'), r);

  // Delete
  const danielsActivity = feed.find((a) => a.athlete.name === 'Daniel Brooks');
  r = await call('DELETE', `/activities/${danielsActivity.id}`, { token: maya });
  check('delete other athlete\'s activity 403 forbidden', r.status === 403 && isErr(r.body, 'forbidden', 'You can only delete your own activities.'), r);
  r = await call('GET', `/activities/${danielsActivity.id}`, { token: maya });
  check('forbidden delete leaves activity', r.status === 200, r);
  r = await call('PUT', `/activities/${run.id}`, { token: maya, body: { title: 'edit' } });
  check('PUT /activities/:id 404 not_found', r.status === 404 && r.body?.error === 'not_found', r);

  // /me/activities stats
  r = await call('GET', '/me/activities', { token: newToken });
  check('/me empty stats', r.status === 200 && JSON.stringify(r.body) === JSON.stringify({ activities: [], stats: { activity_count: 0, total_distance_km: 0 } }), r.body);
  await call('POST', '/activities', { token: newToken, body: { sport: 'run', title: 'First run', distance_km: 7.2, duration_seconds: 2295, activity_date: today } });
  await call('POST', '/activities', { token: newToken, body: { sport: 'ride', title: 'First ride', distance_km: 40, duration_seconds: 4800, activity_date: today } });
  r = await call('GET', '/me/activities', { token: newToken });
  check('/me stats 2 activities, 47.2 km', r.body?.stats?.activity_count === 2 && r.body?.stats?.total_distance_km === 47.2 && r.body.activities.every((a) => a.is_mine), r.body?.stats);
  r = await call('GET', '/me/activities', { token: maya });
  check('/me Maya only own activities', r.body?.activities?.length > 0 && r.body.activities.every((a) => a.athlete.id === mayaId), r.body?.stats);

  // Delete own, with kudos cascade
  r = await call('POST', `/activities/${ride.id}/kudos`, { token: daniel });
  check('Daniel kudos Maya ride', r.status === 200 && r.body?.kudos_count === 1, r);
  r = await call('DELETE', `/activities/${ride.id}`, { token: maya });
  check('delete own activity 204 empty body', r.status === 204 && r.body === null, r);
  r = await call('GET', `/activities/${ride.id}`, { token: maya });
  check('deleted activity now 404', r.status === 404, r);
  r = await call('DELETE', `/activities/${ride.id}`, { token: maya });
  check('delete again 404 not_found', r.status === 404 && isErr(r.body, 'not_found', 'Activity not found.'), r);

  // Cleanup Maya's extra test activities (leave the run for the browser? no: remove all API test data)
  await call('DELETE', `/activities/${run.id}`, { token: maya });
  await call('DELETE', `/activities/${oddRideId}`, { token: maya });

  // Remove the throwaway signup user's activities so they don't clutter the demo feed.
  for (const a of (await call('GET', '/me/activities', { token: newToken })).body.activities) {
    await call('DELETE', `/activities/${a.id}`, { token: newToken });
  }

  // Unknown route
  r = await call('GET', '/does-not-exist');
  check('unknown route 404 generic shape', r.status === 404 && isErr(r.body, 'not_found', 'Not found.'), r);

  console.log(`\n${passed}/${passed + failed} passed`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
