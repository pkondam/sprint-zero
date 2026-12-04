# Decisions

_Sprint Zero build compared to Strava. Level: MVP._

## Why this document exists

Stridely is a small, original activity-sharing app built around one loop: log a run or ride, see it in a shared feed, and give kudos. We compared it against Strava, which does that and much more, from GPS recording to segments and paid training plans. This document lists what we left out or simplified and why. At MVP level, every cut serves the same goal: make the core loop work end to end with real accounts and saved data, and nothing else.

## Scope decisions

### Activities are typed in, not recorded

- **Reference does:** records activities live with phone GPS, syncs them from watches and bike computers, and accepts GPX/FIT file uploads.
- **We chose to:** have athletes type in sport, title, distance, duration, and date.
- **Reason:** GPS maps are excluded in scope.md, and manual entry is all the core loop needs to put an activity in the feed.

### No route maps

- **Reference does:** shows a map of the route on every GPS activity.
- **We chose to:** show stats only (distance, duration, pace or speed).
- **Reason:** explicitly excluded in scope.md ("GPS maps").

### No device sync

- **Reference does:** imports activities automatically from Garmin, Apple Watch, Wahoo, Polar, and others.
- **We chose to:** support manual entry only.
- **Reason:** each integration needs third-party accounts and keys, which an MVP of the core loop does not need.

### No segments or leaderboards

- **Reference does:** lets users time themselves on shared stretches of road and ranks them on leaderboards.
- **We chose to:** leave segments out entirely.
- **Reason:** explicitly excluded in scope.md; segments also depend on GPS data we don't collect.

### No clubs

- **Reference does:** offers groups with their own feeds, members, and leaderboards.
- **We chose to:** have a single shared feed for everyone.
- **Reason:** explicitly excluded in scope.md. One feed already gives a small group the club experience.

### No subscription or paid tier

- **Reference does:** puts goals, training plans, routes, leaderboards, and analysis behind a paid subscription.
- **We chose to:** make everything free, with no billing.
- **Reason:** explicitly excluded in scope.md.

### Everyone sees everyone, no following

- **Reference does:** builds each feed from the athletes you follow.
- **We chose to:** show every athlete's activities in one feed, newest first.
- **Reason:** the core loop is "see it in a feed and give kudos". A shared feed proves that with less to build, and suits the small groups this MVP targets.

### Kudos only, no comments

- **Reference does:** supports kudos and comment threads on each activity.
- **We chose to:** support kudos (give and take back) and leave comments out.
- **Reason:** kudos is named in the core loop; comments are a second conversation feature that the loop does not need.

### Two sports: Run and Ride

- **Reference does:** supports dozens of sport types.
- **We chose to:** support Run and Ride only.
- **Reason:** the core loop names "a run or ride"; more sports are a one-line change later.

### No privacy settings

- **Reference does:** lets athletes make each activity public, followers-only, or private, with privacy zones.
- **We chose to:** show every activity to every signed-in athlete.
- **Reason:** with no follower graph and no maps, there is nothing sensitive to hide at MVP level.

### No editing after save

- **Reference does:** lets athletes edit an activity's details.
- **We chose to:** allow delete (should-have) but not edit.
- **Reason:** the core loop only needs create; delete-and-relog covers mistakes.

### Simple profile stats instead of fitness analysis

- **Reference does:** offers weekly stats, Relative Effort, fitness trends, goals, training plans, and heatmaps.
- **We chose to:** show a "My activities" list with total distance and activity count (should-have).
- **Reason:** analysis features sit outside the core loop and, in the reference, mostly behind the excluded subscription.

### Left out: photos, posts, challenges, routes, Beacon, AI insights, public API

- **Reference does:** all of these, as add-ons around the core activity record.
- **We chose to:** leave all of them out.
- **Reason:** none are part of logging, the feed, or kudos, so they are outside the MVP core loop.

## Technical decisions

### Stack: node-react with the local data layer

- **We chose:** a React (Vite) frontend, an Express backend, and a local SQLite file for data, with the backend issuing its own login tokens.
- **Reason:** the local data layer means the demo runs right after cloning, with no accounts, keys, or `.env` file. Sprint Zero ships from a small catalog of stacks so the build stays predictable.

### Project type: web-app

- **We chose:** a browser UI plus an API.
- **Reason:** the core loop is visual (a feed with kudos buttons), so it needs screens, not just endpoints.

### Testing: Playwright via MCP

- **We chose:** Playwright driven by the QA sub-agent through the Playwright MCP, plus API integration tests.
- **Reason:** browser-driven tests catch the real user journey, including signup, login, logout, and the kudos flow. MCP means the agent drives the browser without us wiring a test framework by hand.

### Build level: MVP

- **We chose:** MVP.
- **Reason:** the goal is to show the idea actually works: real accounts, saved activities, and kudos that survive a logout, on one core loop.

### Units: kilometres

- **We chose:** distances in kilometres, pace in minutes per km for runs, speed in km/h for rides.
- **Reason:** one unit system keeps the forms and the maths simple; a miles preference can come later.

### Pace and speed are calculated, not stored

- **We chose:** the backend stores distance and duration, and calculates pace or speed when it returns an activity.
- **Reason:** one source of truth; the numbers can never disagree with the inputs.

### Feed shows the latest 50 activities

- **We chose:** the shared feed returns the 50 most recent activities, with no "Load more".
- **Reason:** plenty for a small demo group, and it avoids building paging before anyone needs it.

### Logging out happens in the browser

- **We chose:** logging out deletes the stored login token in the browser; there is no server-side logout. Tokens last 7 days.
- **Reason:** the simplest approach that meets the logout stories at MVP level.

## What we'd add next

1. **Comments on activities.** The biggest jump in social value for little work: one more record type attached to activities, reusing the kudos pattern.
2. **Following and a "Following" feed tab.** Needed once the group outgrows a single shared feed.
3. **Edit an activity.** Removes the delete-and-relog workaround and is cheap to add.
4. **More sports and weekly totals.** Swim, hike, and walk, plus a weekly-distance summary on the profile, to keep athletes coming back.
5. **GPX upload with a simple route map.** Brings back the most recognisable part of the reference, at a much higher build cost.

## Backend build notes

- **Re-seeding replaces the demo athletes.** The seed deletes the five demo athletes (and, through cascades, their activities and kudos) and inserts them again with new IDs. This keeps it idempotent and leaves user-created accounts alone. Tokens issued to demo athletes before a re-seed stop working (`401`), so they log in again.
- **Tokens for deleted accounts are rejected.** Protected routes check that the token's athlete still exists and return the standard `401 unauthorized` if not.
- **Malformed JSON bodies** return `400 { "error": "validation_error", "message": "Request body must be valid JSON." }`. The contract does not cover this case; the shape follows the contract's error convention.
- **Seed dates use the machine's local calendar date**, so the newest demo activity shows as "today" for the person running the demo.
- **Kudos on your own activity** is blocked on `POST /activities/:id/kudos` only (`403 own_activity`), as the contract lists. `DELETE` on your own activity simply returns the unchanged count, since you can never have given yourself kudos.

## Frontend decisions

### No marketing landing page

- **We chose:** `/` redirects to `/feed` when signed in and to `/login` otherwise, as the user stories specify, instead of a public marketing page.
- **Reason:** the user stories define `/` as a redirect; a landing page would contradict them and isn't part of the core loop.

### Plain CSS, no Tailwind

- **We chose:** one small hand-written stylesheet (`client/src/styles.css`) with a teal accent.
- **Reason:** with no landing page to polish, a Tailwind setup would add a dependency for no gain at MVP level.

### Session restore and expiry

- **We chose:** the token lives in `localStorage`; on load the app calls `GET /auth/me`, and any 401 from a protected call clears the token and sends the athlete to `/login`. If the API is unreachable on load, the token is kept so a backend restart doesn't log people out.
- **Reason:** the simplest way to meet the session-persistence and logout stories with the local data layer.

### Kudos and delete stay simple

- **We chose:** kudos buttons update the card from the API response (no optimistic update) and are disabled while a request is in flight, so a double click sends one request. On `/me`, deleting asks `window.confirm`, then reloads the list and totals.
- **Reason:** keeps the count always in step with the server, which matters more than a few milliseconds of responsiveness at MVP level.
