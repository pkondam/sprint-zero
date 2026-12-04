# Sprint Zero — Scope

## Reference

- **Company URL:** https://www.strava.com
- **Repo URL:** not provided

## Build configuration

- **Project type:** web-app
- **Stack profile:** node-react
- **Data layer:** local

A React + Vite UI talking to an Express API, with data and auth stored locally in SQLite (no external account needed).

## Build level

**MVP**

Real signup and login, real activity data persisted in SQLite, and the core loop below works end-to-end for a logged-in athlete.

## Core loop

A logged-in athlete logs a run or ride, sees it appear in an activity feed alongside other athletes' activities, and gives kudos to an activity.

## Excludes

- GPS maps (no route maps, map rendering, or GPS file upload)
- Segments
- Clubs
- Subscriptions (no paid tier or paywalled features)

## Assumptions made during scoping

- [ASSUMED] Activities are entered manually (type, distance, duration, title, date), since GPS maps and file upload are excluded.
- [ASSUMED] The product is an original activity tracker modeled on Strava's core workflow, with its own name and look; it does not reuse Strava's branding.
