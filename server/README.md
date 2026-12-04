# Stridely API (server)

An Express API backed by a local SQLite file (`server/data.db`). Sign-up and login are handled by this server itself, which issues its own login tokens (JWTs, valid for 7 days).

**No account, no keys, and no `.env` file are needed.** Everything runs locally.

## Run it

1. Install dependencies: `cd server && npm install`
2. Load the demo data: `npm run seed` (it prints the demo login)
3. Start the API: `node index.js`

The API runs on **http://localhost:3001** and accepts browser requests from the frontend at `http://localhost:5173`.

Demo login (also printed by the seed): `maya.okafor@example.com` / `riverloop2026`. The other demo athletes (Daniel Brooks, Priya Raman, Tomás Herrera, Aisha Bello) use the same password.

Running the seed again resets the demo athletes and their activities and kudos. Accounts you created yourself are kept. Any open demo-athlete sessions will need to log in again after a re-seed.

## Optional setting

`JWT_SECRET` sets the token signing secret. If unset, a built-in development secret is used, which is fine for local demos.

## Files

- `index.js` — starts the server and registers the routes
- `db.js` — opens the SQLite file and creates the tables if they are missing
- `auth.js` — token signing and the "must be logged in" check
- `activityShape.js` — turns a database row into the activity object the contract defines (adds pace, speed, kudos)
- `routes/auth.js` — `/auth/signup`, `/auth/login`, `/auth/me`
- `routes/activities.js` — the shared feed, logging, deleting, and kudos
- `routes/me.js` — `/me/activities` with totals
- `seed.js` — demo athletes, activities, and kudos

The full list of endpoints and response shapes is in `docs/api-contract.md`.
