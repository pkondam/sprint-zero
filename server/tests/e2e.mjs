// Browser end-to-end tests for Stridely (Step 7b fallback: playwright npm package, headless Chromium).
// Needs the API on 3001 and the Vite UI on 5173, after a fresh seed.
// Run with: node tests/e2e.mjs
import { chromium } from 'playwright';

const APP = 'http://localhost:5173';
const API = 'http://localhost:3001';
const MAYA = { email: 'maya.okafor@example.com', password: 'riverloop2026' };
let passed = 0;
let failed = 0;

async function step(name, fn) {
  try {
    const detail = await fn();
    passed++;
    console.log(`PASS  ${name}${detail ? `  (${detail})` : ''}`);
  } catch (e) {
    failed++;
    console.log(`FAIL  ${name}  -> ${e.message.split('\n')[0]}`);
  }
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }

// Set E2E_CHROME=1 to run in the installed Google Chrome with the window visible (slowed down so you can watch).
const useChrome = !!process.env.E2E_CHROME;
const browser = await chromium.launch(useChrome ? { channel: 'chrome', headless: false, slowMo: 250 } : {});
const page = await browser.newPage();
const consoleErrors = [];
page.on('pageerror', (e) => consoleErrors.push(e.message));
const t = (id) => page.getByTestId(id);
const card = (title, athlete) =>
  t('activity-card').filter({ has: page.getByTestId('activity-title').getByText(title, { exact: true }) })
    .filter({ has: page.getByTestId('activity-athlete').getByText(athlete, { exact: true }) });

async function login(creds) {
  await page.goto(`${APP}/login`);
  await t('email-input').fill(creds.email);
  await t('password-input').fill(creds.password);
  await t('login-button').click();
  await page.waitForURL('**/feed');
  await t('activity-card').first().waitFor();
}
async function logout() {
  await t('logout-button').click();
  await page.waitForURL('**/login');
}

const name = 'Rosa Lindqvist';
const email = `qa-test-${Date.now()}@example.com`;

// ---------- Auth dance ----------
await step('A1 signup at /signup lands on /feed with name in header', async () => {
  await page.goto(`${APP}/signup`);
  await t('name-input').fill(name);
  await t('email-input').fill(email);
  await t('password-input').fill('tempo-tuesday-42');
  await t('signup-button').click();
  await page.waitForURL('**/feed', { timeout: 5000 });
  await t('header-user-name').getByText(name).waitFor({ timeout: 5000 });
  return page.url();
});

await step('A2 reload keeps the session on /feed', async () => {
  await page.reload();
  await t('header-user-name').getByText(name).waitFor({ timeout: 5000 });
  assert(page.url().endsWith('/feed'), `url is ${page.url()}`);
});

await step('A3 Log out lands on /login and clears the token', async () => {
  await logout();
  const tok = await page.evaluate(() => localStorage.getItem('stridely_access_token'));
  assert(tok === null, 'token still stored');
});

await step('A4 visiting /feed, /me, /activities/new while logged out redirects to /login', async () => {
  for (const p of ['/feed', '/me', '/activities/new']) {
    await page.goto(APP + p);
    await page.waitForURL('**/login', { timeout: 5000 });
  }
});

await step('A5 log in as Maya lands on /feed with "Maya Okafor" in header', async () => {
  await login(MAYA);
  await t('header-user-name').getByText('Maya Okafor').waitFor();
});

await step('A6 protected API call from the browser without a token -> 401', async () => {
  const r = await page.evaluate(async (api) => {
    const res = await fetch(`${api}/activities`);
    return { status: res.status, body: await res.json() };
  }, API);
  assert(r.status === 401 && r.body.error === 'unauthorized' && r.body.message === 'Please log in.', JSON.stringify(r));
  return JSON.stringify(r);
});

await step('A7 expired/corrupt stored token -> app sends athlete to /login', async () => {
  await page.evaluate(() => localStorage.setItem('stridely_access_token', 'expired'));
  await page.reload();
  await page.waitForURL('**/login', { timeout: 5000 });
  const tok = await page.evaluate(() => localStorage.getItem('stridely_access_token'));
  assert(tok === null, 'bad token not cleared');
});

// ---------- Core loop ----------
await login(MAYA);
const runTitle = 'Foggy river loop';

await step('C1 Log activity: run "Foggy river loop" 7.2 km 0h 38m 15s today -> back on /feed', async () => {
  await t('log-activity-button').click();
  await page.waitForURL('**/activities/new');
  await t('sport-select').selectOption('run');
  await t('title-input').fill(runTitle);
  await t('distance-input').fill('7.2');
  await t('hours-input').fill('0');
  await t('minutes-input').fill('38');
  await t('seconds-input').fill('15');
  const date = await t('date-input').inputValue();
  await t('save-activity').click();
  await page.waitForURL('**/feed', { timeout: 5000 });
  await t('activity-card').first().waitFor();
  return `date field defaulted to ${date}`;
});

await step('C2 top card shows the new run: 7.2 km, 38:15, 5:19 /km, 0 kudos, by Maya', async () => {
  const top = t('activity-card').first();
  const got = {
    title: await top.getByTestId('activity-title').innerText(),
    athlete: await top.getByTestId('activity-athlete').innerText(),
    distance: await top.getByTestId('activity-distance').innerText(),
    duration: await top.getByTestId('activity-duration').innerText(),
    pace: await top.getByTestId('activity-pace').innerText(),
    kudos: await top.getByTestId('kudos-count').innerText(),
  };
  const want = { title: runTitle, athlete: 'Maya Okafor', distance: '7.2 km', duration: '38:15', pace: '5:19 /km', kudos: '0 kudos' };
  assert(JSON.stringify(got) === JSON.stringify(want), JSON.stringify(got));
  return JSON.stringify(got);
});

await step('C3 feed shows other athletes\' activities', async () => {
  const names = new Set(await t('activity-athlete').allInnerTexts());
  const others = [...names].filter((n) => n !== 'Maya Okafor');
  assert(others.length >= 3, `only ${[...names]}`);
  return `athletes: ${[...names].join(', ')}`;
});

await step('C4 no kudos button on any of Maya\'s own cards; present on others', async () => {
  const cards = await t('activity-card').all();
  let own = 0, others = 0;
  for (const c of cards) {
    const who = await c.getByTestId('activity-athlete').innerText();
    const hasBtn = (await c.getByTestId('kudos-button').count()) > 0;
    if (who === 'Maya Okafor') { own++; assert(!hasBtn, 'kudos button on own card'); }
    else { others++; assert(hasBtn, `no kudos button on ${who}'s card`); }
  }
  return `${own} own cards without button, ${others} others with button`;
});

// Pick another athlete's activity Maya hasn't kudoed yet.
let target;
await step('C5 Give kudos on another athlete\'s activity -> count +1, "Kudos given"', async () => {
  const cards = await t('activity-card').all();
  for (const c of cards) {
    const btn = c.getByTestId('kudos-button');
    if ((await btn.count()) && (await btn.innerText()) === 'Give kudos') {
      target = {
        title: await c.getByTestId('activity-title').innerText(),
        athlete: await c.getByTestId('activity-athlete').innerText(),
        before: parseInt(await c.getByTestId('kudos-count').innerText(), 10),
      };
      break;
    }
  }
  assert(target, 'no un-kudoed activity found');
  const c = card(target.title, target.athlete);
  await c.getByTestId('kudos-button').click();
  await c.getByTestId('kudos-button').getByText('Kudos given').waitFor({ timeout: 5000 });
  const after = await c.getByTestId('kudos-count').innerText();
  assert(after === `${target.before + 1} kudos`, `count ${after}, expected ${target.before + 1}`);
  return `${target.athlete} "${target.title}": ${target.before} -> ${after}`;
});

await step('C6 kudos survive reload and logout/login', async () => {
  await page.reload();
  let c = card(target.title, target.athlete);
  await c.getByTestId('kudos-button').getByText('Kudos given').waitFor({ timeout: 5000 });
  await logout();
  await login(MAYA);
  c = card(target.title, target.athlete);
  await c.getByTestId('kudos-button').getByText('Kudos given').waitFor({ timeout: 5000 });
  const n = await c.getByTestId('kudos-count').innerText();
  assert(n === `${target.before + 1} kudos`, n);
  return n;
});

await step('C7 Take kudos back -> count back, "Give kudos", persists on reload', async () => {
  let c = card(target.title, target.athlete);
  await c.getByTestId('kudos-button').click();
  await c.getByTestId('kudos-button').getByText('Give kudos').waitFor({ timeout: 5000 });
  assert((await c.getByTestId('kudos-count').innerText()) === `${target.before} kudos`, 'count not restored');
  await page.reload();
  c = card(target.title, target.athlete);
  await c.getByTestId('kudos-button').getByText('Give kudos').waitFor({ timeout: 5000 });
  assert((await c.getByTestId('kudos-count').innerText()) === `${target.before} kudos`, 'count not restored after reload');
});

await step('C8 double-click "Give kudos" -> count goes up by one only', async () => {
  const c = card(target.title, target.athlete);
  await c.getByTestId('kudos-button').dblclick();
  await page.waitForTimeout(800);
  await page.reload();
  const c2 = card(target.title, target.athlete);
  await c2.getByTestId('kudos-count').waitFor();
  const n = await c2.getByTestId('kudos-count').innerText();
  const label = await c2.getByTestId('kudos-button').innerText();
  // A double click may toggle on then off; either way the count must never exceed +1.
  assert(n === `${target.before + 1} kudos` || n === `${target.before} kudos`, n);
  // Restore to the un-kudoed state for a clean demo.
  if (label === 'Kudos given') {
    await c2.getByTestId('kudos-button').click();
    await c2.getByTestId('kudos-button').getByText('Give kudos').waitFor();
  }
  return `after double click: ${n}, button "${label}"`;
});

let meBefore;
await step('C9 /me totals match the API and show only Maya\'s activities', async () => {
  await t('nav-my-activities').click();
  await page.waitForURL('**/me');
  await t('stats-count').waitFor();
  const token = await page.evaluate(() => localStorage.getItem('stridely_access_token'));
  const api = await page.evaluate(async ([a, tok]) =>
    (await fetch(`${a}/me/activities`, { headers: { Authorization: `Bearer ${tok}` } })).json(), [API, token]);
  const count = await t('stats-count').innerText();
  const dist = await t('stats-distance').innerText();
  assert(count === `${api.stats.activity_count} activities`, `${count} vs ${api.stats.activity_count}`);
  assert(dist === `${api.stats.total_distance_km.toFixed(1)} km total`, `${dist} vs ${api.stats.total_distance_km}`);
  const athletes = new Set(await t('activity-athlete').allInnerTexts());
  assert(athletes.size === 1 && athletes.has('Maya Okafor'), [...athletes].join(','));
  assert((await t('kudos-button').count()) === 0, 'kudos button on /me');
  meBefore = { n: api.stats.activity_count, km: api.stats.total_distance_km };
  return `${count}, ${dist}`;
});

await step('C10 Delete the new run on /me (accept confirm) -> gone, totals drop by 1 and 7.2 km', async () => {
  let dialogMsg = '';
  page.once('dialog', async (d) => { dialogMsg = d.message(); await d.accept(); });
  const topRun = t('activity-card').first();
  assert((await topRun.getByTestId('activity-title').innerText()) === runTitle, 'top /me card is not the new run');
  const runsBefore = await card(runTitle, 'Maya Okafor').count();
  await topRun.getByTestId('delete-activity').click();
  const wantCount = `${meBefore.n - 1} activities`;
  await t('stats-count').getByText(wantCount, { exact: true }).waitFor({ timeout: 5000 });
  const dist = await t('stats-distance').innerText();
  const wantKm = `${(Math.round((meBefore.km - 7.2) * 10) / 10).toFixed(1)} km total`;
  assert(dist === wantKm, `${dist} vs ${wantKm}`);
  assert((await card(runTitle, 'Maya Okafor').count()) === runsBefore - 1, 'run card still present');
  return `dialog: "${dialogMsg}"; now ${wantCount}, ${dist}`;
});

await step('C11 deleted run no longer in /feed (seeded run of same name remains)', async () => {
  await t('nav-feed').click();
  await page.waitForURL('**/feed');
  await t('activity-card').first().waitFor();
  const n = await card(runTitle, 'Maya Okafor').count();
  assert(n === 1, `${n} "${runTitle}" cards by Maya (expected only the seeded one)`);
});

await step('C12 no uncaught page errors during the run', async () => {
  assert(consoleErrors.length === 0, consoleErrors.join(' | '));
});

await browser.close();
console.log(`\n${passed}/${passed + failed} passed`);
process.exit(failed ? 1 : 0);
