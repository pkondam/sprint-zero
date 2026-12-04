# API contract

_Sprint Zero build. Stack: node-react. Data layer: local. Level: MVP._

## Auth

The backend exposes `POST /auth/signup`, `POST /auth/login`, and `GET /auth/me`. Signup and login return `{ access_token, user }`. The `access_token` is a JWT the backend signs itself (secret from `JWT_SECRET`, defaulting to a baked-in dev secret; expiry 7 days). The client stores the token in `localStorage` and sends it as `Authorization: Bearer <token>` on every protected call. Logging out is client-side only: the client deletes the stored token. There is no logout endpoint.

Protected routes verify the JWT with the backend's own secret. A missing, invalid, or expired token returns `401` with `{ "error": "unauthorized", "message": "Please log in." }`.

**User scoping in this product.** Stridely has a shared feed, so this contract deliberately differs from the usual "list returns only my records" rule (see the PRD: "show every athlete's activities in one feed"):

- `GET /activities` returns activities from **all** athletes. This is intentional.
- `GET /me/activities` returns only the current athlete's activities.
- Writes are always scoped to the current athlete: new activities are owned by them, kudos are given as them, and only the owner may delete an activity (others get `403`).

## Base URL

`http://localhost:3001` (node-react backend). The frontend runs on `http://localhost:5173`; the backend allows CORS from that origin.

## Entities

- `User` (athlete): someone with an account. Fields: `id`, `name`, `email`, `password_hash` (never returned), `created_at`.
- `Activity`: one run or ride logged by an athlete. Stored fields: `id`, `user_id`, `sport`, `title`, `distance_km`, `duration_seconds`, `activity_date`, `created_at`.
- `Kudos`: one athlete's kudos on one activity. Stored fields: `user_id`, `activity_id`, `created_at`. The pair (`user_id`, `activity_id`) is unique. Deleting an activity deletes its kudos.

### The Activity response object

Every endpoint that returns an activity uses this exact shape:

```json
{
  "id": "6f1c2a9e-3b7d-4c55-9a0e-2d8f4b1e7c33",
  "athlete": { "id": "b3e1d6a2-8f4c-4e2b-9c1d-5a7f3e9b2c10", "name": "Maya Okafor" },
  "sport": "run",
  "title": "Foggy river loop",
  "distance_km": 7.2,
  "duration_seconds": 2295,
  "activity_date": "2026-11-28",
  "pace_seconds_per_km": 319,
  "speed_kmh": null,
  "kudos_count": 3,
  "kudoed_by_me": false,
  "is_mine": false,
  "created_at": "2026-11-28T07:42:10Z"
}
```

- `sport` is `"run"` or `"ride"`.
- `activity_date` is a calendar date, `YYYY-MM-DD`.
- `pace_seconds_per_km` = `round(duration_seconds / distance_km)` for runs, `null` for rides.
- `speed_kmh` = `distance_km / (duration_seconds / 3600)` rounded to 1 decimal for rides, `null` for runs.
- `kudoed_by_me` and `is_mine` are computed for the athlete making the request.

### Display formatting (frontend)

- Distance: one decimal place plus " km" (`7.2 km`, `40.0 km`).
- Duration: `M:SS` or `MM:SS` under one hour (`38:15`), `H:MM:SS` from one hour (`1:20:00`).
- Pace: `M:SS /km` from `pace_seconds_per_km` (`319` → `5:19 /km`).
- Speed: one decimal plus " km/h" (`30.0 km/h`).
- Kudos count: `"<n> kudos"` (`0 kudos`, `3 kudos`).

## Endpoints

### POST /auth/signup

**Purpose:** create an account and start a session.
**Auth:** public
**Request body:**

```json
{ "name": "Priya Raman", "email": "priya.raman@example.com", "password": "tempo-tuesday-42" }
```

**Response:** `201 Created`

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "c9a4e7b1-2d3f-4a6c-8e5b-1f0d9c7a3b21",
    "name": "Priya Raman",
    "email": "priya.raman@example.com",
    "created_at": "2026-11-30T18:05:44Z"
  }
}
```

**Error responses:**

- `400` `{ "error": "validation_error", "message": "Name, email, and a password of at least 8 characters are required." }` when name is blank, email is blank or has no `@`, or password is under 8 characters.
- `409` `{ "error": "email_taken", "message": "An account with this email already exists." }`

**Notes:** emails are trimmed and lowercased before saving and comparing. Passwords are hashed with `bcryptjs`.

### POST /auth/login

**Purpose:** sign in to an existing account.
**Auth:** public
**Request body:**

```json
{ "email": "maya.okafor@example.com", "password": "riverloop2026" }
```

**Response:** `200 OK`, same shape as signup:

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "b3e1d6a2-8f4c-4e2b-9c1d-5a7f3e9b2c10",
    "name": "Maya Okafor",
    "email": "maya.okafor@example.com",
    "created_at": "2026-11-02T06:15:00Z"
  }
}
```

**Error responses:**

- `401` `{ "error": "invalid_credentials", "message": "Invalid email or password." }` for an unknown email or wrong password (same message for both).

### GET /auth/me

**Purpose:** return the signed-in athlete. The frontend calls this on load to restore a session.
**Auth:** required
**Request body:** none
**Response:** `200 OK`

```json
{
  "user": {
    "id": "b3e1d6a2-8f4c-4e2b-9c1d-5a7f3e9b2c10",
    "name": "Maya Okafor",
    "email": "maya.okafor@example.com",
    "created_at": "2026-11-02T06:15:00Z"
  }
}
```

**Error responses:** `401 unauthorized`. The frontend treats this as "logged out": it deletes the stored token and goes to `/login`.

### GET /activities

**Purpose:** the shared feed. Activities from every athlete.
**Auth:** required
**Request body:** none
**Response:** `200 OK`

```json
{
  "activities": [
    {
      "id": "6f1c2a9e-3b7d-4c55-9a0e-2d8f4b1e7c33",
      "athlete": { "id": "b3e1d6a2-8f4c-4e2b-9c1d-5a7f3e9b2c10", "name": "Maya Okafor" },
      "sport": "run",
      "title": "Foggy river loop",
      "distance_km": 7.2,
      "duration_seconds": 2295,
      "activity_date": "2026-11-28",
      "pace_seconds_per_km": 319,
      "speed_kmh": null,
      "kudos_count": 3,
      "kudoed_by_me": true,
      "is_mine": false,
      "created_at": "2026-11-28T07:42:10Z"
    },
    {
      "id": "a2d7c4e9-1b6f-4f3a-8d2c-7e9b5a1c4f08",
      "athlete": { "id": "e7f2b9c4-6a1d-4b8e-a3c5-9d0f2e6b7a14", "name": "Daniel Brooks" },
      "sport": "ride",
      "title": "Hill repeats on Ridge Road",
      "distance_km": 40.0,
      "duration_seconds": 4800,
      "activity_date": "2026-11-27",
      "pace_seconds_per_km": null,
      "speed_kmh": 30.0,
      "kudos_count": 1,
      "kudoed_by_me": false,
      "is_mine": false,
      "created_at": "2026-11-27T17:20:03Z"
    }
  ]
}
```

**Notes:** ordered by `activity_date` descending, then `created_at` descending. Returns at most the latest 50 activities. An empty feed returns `{ "activities": [] }`.

### GET /me/activities

**Purpose:** the signed-in athlete's own activities and totals, for `/me`.
**Auth:** required
**Request body:** none
**Response:** `200 OK`

```json
{
  "activities": [
    {
      "id": "d4b8e2f1-7c3a-4e9d-b5a6-0c1f8e2d9a47",
      "athlete": { "id": "c9a4e7b1-2d3f-4a6c-8e5b-1f0d9c7a3b21", "name": "Priya Raman" },
      "sport": "ride",
      "title": "First ride with the group",
      "distance_km": 18.5,
      "duration_seconds": 3120,
      "activity_date": "2026-11-30",
      "pace_seconds_per_km": null,
      "speed_kmh": 21.3,
      "kudos_count": 2,
      "kudoed_by_me": false,
      "is_mine": true,
      "created_at": "2026-11-30T18:12:30Z"
    }
  ],
  "stats": { "activity_count": 1, "total_distance_km": 18.5 }
}
```

**Notes:** same ordering as the feed, no 50 limit. `total_distance_km` is rounded to 1 decimal. With no activities: `{ "activities": [], "stats": { "activity_count": 0, "total_distance_km": 0 } }`.

### GET /activities/:id

**Purpose:** fetch one activity.
**Auth:** required
**Request body:** none
**Response:** `200 OK`, `{ "activity": <Activity response object> }`
**Error responses:** `404` `{ "error": "not_found", "message": "Activity not found." }`
**Notes:** any signed-in athlete can read any activity.

### POST /activities

**Purpose:** log a run or ride as the signed-in athlete.
**Auth:** required
**Request body:**

```json
{
  "sport": "run",
  "title": "Foggy river loop",
  "distance_km": 7.2,
  "duration_seconds": 2295,
  "activity_date": "2026-11-28"
}
```

**Response:** `201 Created`, `{ "activity": <Activity response object> }` with `kudos_count: 0`, `kudoed_by_me: false`, `is_mine: true`.
**Error responses:**

- `400` `{ "error": "validation_error", "message": "Please fill in a title, distance, and duration." }` when `sport` is not `run` or `ride`, `title` is blank (after trimming) or over 100 characters, `distance_km` is not a number greater than 0, `duration_seconds` is not an integer greater than 0, or `activity_date` is not a valid `YYYY-MM-DD` date.

**Notes:** the frontend converts hours, minutes, and seconds into `duration_seconds` before sending.

### PUT /activities/:id

Not provided. Editing is ruled out at MVP (user stories, Nice-to-have: "edit an activity after saving"; decisions: "No editing after save").

### DELETE /activities/:id

**Purpose:** delete one of my own activities, along with its kudos.
**Auth:** required
**Request body:** none
**Response:** `204 No Content`
**Error responses:**

- `403` `{ "error": "forbidden", "message": "You can only delete your own activities." }`
- `404` `{ "error": "not_found", "message": "Activity not found." }`

### POST /activities/:id/kudos

**Purpose:** give kudos to an activity as the signed-in athlete.
**Auth:** required
**Request body:** none
**Response:** `200 OK`

```json
{ "activity_id": "6f1c2a9e-3b7d-4c55-9a0e-2d8f4b1e7c33", "kudos_count": 4, "kudoed_by_me": true }
```

**Error responses:**

- `403` `{ "error": "own_activity", "message": "You can't give kudos to your own activity." }`
- `404` `{ "error": "not_found", "message": "Activity not found." }`

**Notes:** idempotent. If I have already given kudos, nothing changes and the same `200` body comes back. This returns `200` rather than the usual `201` so that a repeat call (a double click) behaves the same as the first.

### DELETE /activities/:id/kudos

**Purpose:** take back my kudos.
**Auth:** required
**Request body:** none
**Response:** `200 OK`

```json
{ "activity_id": "6f1c2a9e-3b7d-4c55-9a0e-2d8f4b1e7c33", "kudos_count": 3, "kudoed_by_me": false }
```

**Error responses:** `404` `{ "error": "not_found", "message": "Activity not found." }`
**Notes:** idempotent. Returns `200` with the new count, not the usual `204`, because the frontend needs the updated count. Taking back kudos I never gave returns the current count unchanged.

## Seed data

The seed script creates the schema if missing and is idempotent (running it twice does not duplicate rows). It creates:

- A demo athlete: name `Maya Okafor`, email `maya.okafor@example.com`, password `riverloop2026`. It prints this email and password to stdout.
- At least four more athletes with realistic names (e.g. Daniel Brooks, Priya Raman, Tomás Herrera, Aisha Bello), all with the password `riverloop2026`.
- About 15 to 20 activities across those athletes over the past two weeks, a mix of runs (5 to 21 km) and rides (20 to 80 km) with realistic titles ("Sunday long run", "Lunchtime tempo", "Coffee ride to the harbour").
- Kudos spread across activities, including some given by Maya and some on Maya's activities, never on an athlete's own activity.

## Conventions

- All request and response bodies are JSON.
- Timestamps are ISO 8601 UTC strings (e.g. `"2026-11-28T07:42:10Z"`). `activity_date` is a plain `YYYY-MM-DD` date.
- IDs are UUID v4 strings.
- Responses never include `user_id` or `password_hash`. Ownership shows up only as `is_mine`, and the author as the `athlete` object.
- `POST` returns `201 Created` with the created resource, except the kudos endpoints, which return `200` as noted above.
- `PUT` is not used in this contract.
- `DELETE /activities/:id` returns `204 No Content`; `DELETE /activities/:id/kudos` returns `200` as noted above.
- Error responses use shape: `{ "error": "short_code", "message": "Human readable." }`
- Unknown routes return `404` `{ "error": "not_found", "message": "Not found." }`.

## What agents must NOT do

- Do not add or remove endpoints without updating this file first.
- Do not change response shapes. The frontend and backend engineers build against this document in parallel, and shape drift breaks the build.
- Do not skip JWT verification on protected routes.
