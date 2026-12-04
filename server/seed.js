// Seeds the local SQLite database with demo athletes, activities, and kudos.
// Safe to run more than once: it removes the demo athletes (and, through
// cascades, their activities and kudos) before inserting them again.
// Run with: npm run seed   (or: node seed.js)
const bcrypt = require('bcryptjs');
const { randomUUID } = require('crypto');
const { db, createSchema, nowIso } = require('./db');

const PASSWORD = 'riverloop2026';

const ATHLETES = [
  { key: 'maya', name: 'Maya Okafor', email: 'maya.okafor@example.com' },
  { key: 'daniel', name: 'Daniel Brooks', email: 'daniel.brooks@example.com' },
  { key: 'priya', name: 'Priya Raman', email: 'priya.raman@example.com' },
  { key: 'tomas', name: 'Tomás Herrera', email: 'tomas.herrera@example.com' },
  { key: 'aisha', name: 'Aisha Bello', email: 'aisha.bello@example.com' },
];

// daysAgo + time give activity_date and created_at, relative to today.
const ACTIVITIES = [
  { key: 'a1', who: 'maya', sport: 'run', title: 'Foggy river loop', km: 7.2, secs: 2295, daysAgo: 0, time: '07:42:10' },
  { key: 'a2', who: 'daniel', sport: 'ride', title: 'Hill repeats on Ridge Road', km: 40.0, secs: 4800, daysAgo: 1, time: '17:20:03' },
  { key: 'a3', who: 'priya', sport: 'run', title: 'Lunchtime tempo', km: 8.0, secs: 2400, daysAgo: 1, time: '12:35:41' },
  { key: 'a4', who: 'tomas', sport: 'ride', title: 'Coffee ride to the harbour', km: 32.5, secs: 4380, daysAgo: 2, time: '09:05:12' },
  { key: 'a5', who: 'aisha', sport: 'run', title: 'Easy recovery jog', km: 5.3, secs: 1950, daysAgo: 3, time: '06:58:30' },
  { key: 'a6', who: 'maya', sport: 'ride', title: 'Commute home the long way', km: 24.8, secs: 3360, daysAgo: 3, time: '18:14:55' },
  { key: 'a7', who: 'daniel', sport: 'run', title: 'Track intervals, 6 x 800m', km: 9.1, secs: 2820, daysAgo: 4, time: '19:02:18' },
  { key: 'a8', who: 'priya', sport: 'ride', title: 'Saturday group ride', km: 62.4, secs: 8100, daysAgo: 5, time: '10:40:07' },
  { key: 'a9', who: 'tomas', sport: 'run', title: 'Sunday long run', km: 21.1, secs: 6540, daysAgo: 6, time: '08:30:44' },
  { key: 'a10', who: 'aisha', sport: 'ride', title: 'Gravel loop past the reservoir', km: 45.7, secs: 6300, daysAgo: 6, time: '14:12:09' },
  { key: 'a11', who: 'maya', sport: 'run', title: 'Sunday long run', km: 16.4, secs: 5520, daysAgo: 7, time: '08:05:36' },
  { key: 'a12', who: 'daniel', sport: 'ride', title: 'Windy coast road out-and-back', km: 78.2, secs: 10440, daysAgo: 8, time: '11:47:22' },
  { key: 'a13', who: 'priya', sport: 'run', title: 'Park run with the dog', km: 5.0, secs: 1710, daysAgo: 9, time: '07:15:50' },
  { key: 'a14', who: 'tomas', sport: 'ride', title: 'Evening spin', km: 22.0, secs: 2880, daysAgo: 10, time: '18:45:03' },
  { key: 'a15', who: 'aisha', sport: 'run', title: 'Hill sprints at Barker Park', km: 6.8, secs: 2310, daysAgo: 11, time: '17:33:27' },
  { key: 'a16', who: 'maya', sport: 'run', title: 'Lunchtime tempo', km: 10.0, secs: 2940, daysAgo: 12, time: '12:20:14' },
  { key: 'a17', who: 'daniel', sport: 'run', title: 'Easy miles by the canal', km: 11.3, secs: 3720, daysAgo: 13, time: '07:09:58' },
  { key: 'a18', who: 'tomas', sport: 'ride', title: 'First ride on the new bike', km: 28.6, secs: 3900, daysAgo: 13, time: '15:26:40' },
];

// [giver, activity]. Never on the giver's own activity (checked below).
const KUDOS = [
  ['daniel', 'a1'], ['priya', 'a1'], ['aisha', 'a1'],
  ['maya', 'a2'], ['tomas', 'a2'],
  ['maya', 'a3'], ['daniel', 'a3'],
  ['priya', 'a4'],
  ['maya', 'a5'], ['tomas', 'a5'],
  ['aisha', 'a6'], ['tomas', 'a6'],
  ['priya', 'a7'],
  ['maya', 'a8'], ['daniel', 'a8'], ['tomas', 'a8'], ['aisha', 'a8'],
  ['maya', 'a9'], ['priya', 'a9'],
  ['daniel', 'a10'],
  ['priya', 'a11'], ['daniel', 'a11'], ['tomas', 'a11'], ['aisha', 'a11'],
  ['aisha', 'a12'],
  ['maya', 'a13'],
  ['daniel', 'a15'], ['maya', 'a15'],
  ['priya', 'a16'],
  ['aisha', 'a18'], ['maya', 'a18'],
];

// Calendar date (YYYY-MM-DD) in the machine's local time zone, so "today" matches the user's today.
function dateDaysAgo(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

createSchema();

const seed = db.transaction(() => {
  // Idempotency: remove previous demo athletes; cascades clear their activities and kudos.
  const removeUser = db.prepare('DELETE FROM users WHERE email = ?');
  ATHLETES.forEach((a) => removeUser.run(a.email));

  const hash = bcrypt.hashSync(PASSWORD, 10);
  const userIds = {};
  const insertUser = db.prepare(
    'INSERT INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)'
  );
  ATHLETES.forEach((a) => {
    userIds[a.key] = randomUUID();
    const joined = new Date(`${dateDaysAgo(28)}T06:15:00Z`);
    insertUser.run(userIds[a.key], a.name, a.email, hash, nowIso(joined));
  });

  const activityIds = {};
  const owners = {};
  const insertActivity = db.prepare(
    `INSERT INTO activities (id, user_id, sport, title, distance_km, duration_seconds, activity_date, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  ACTIVITIES.forEach((a) => {
    const date = dateDaysAgo(a.daysAgo);
    activityIds[a.key] = randomUUID();
    owners[a.key] = a.who;
    insertActivity.run(activityIds[a.key], userIds[a.who], a.sport, a.title, a.km, a.secs, date, `${date}T${a.time}Z`);
  });

  const insertKudos = db.prepare('INSERT INTO kudos (user_id, activity_id, created_at) VALUES (?, ?, ?)');
  KUDOS.forEach(([giver, act]) => {
    if (owners[act] === giver) throw new Error(`Seed bug: ${giver} cannot kudos own activity ${act}`);
    insertKudos.run(userIds[giver], activityIds[act], nowIso());
  });
});

seed();

console.log(`Seeded ${ATHLETES.length} athletes, ${ACTIVITIES.length} activities, ${KUDOS.length} kudos.`);
console.log('');
console.log('Demo login:');
console.log('  email:    maya.okafor@example.com');
console.log(`  password: ${PASSWORD}`);
console.log(`(Every demo athlete uses the same password: ${PASSWORD})`);
