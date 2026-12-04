# User stories

_Level: MVP. Expanded from `docs/prd.md`._

Screens referenced below: `/signup`, `/login`, `/feed` (the signed-in home), `/activities/new` (log an activity), and `/me` (my activities). Visiting `/` sends a signed-in athlete to `/feed` and everyone else to `/login`.

## Must-have

### Story 1 — Sign up

**Story:** As a new user, I want to sign up with email and password so that I can access the product.

**Acceptance criteria:**

- Given I am not signed in and on `/signup`, when I fill in "Name", "Email", and "Password" (at least 8 characters) and click "Sign up", then my account is created, a session is started, and I land on `/feed`.
- Given I am on `/feed` after signing up, then the header shows my name and a "Log out" button.
- Given an account already exists for an email, when I try to sign up with that email, then I stay on `/signup` and see the message "An account with this email already exists."
- Given I am on `/signup`, when I click the "Log in" link, then I go to `/login`.

**Priority:** Must-have
**Effort:** Small

### Story 2 — Log in

**Story:** As a returning user, I want to log in so that I can see my own data.

**Acceptance criteria:**

- Given I have an account and am on `/login`, when I enter my "Email" and "Password" and click "Log in", then I land on `/feed` and see activities saved in earlier sessions, including my own.
- Given I am on `/login`, when I enter a wrong password and click "Log in", then I stay on `/login` and see the message "Invalid email or password."
- Given I am on `/login`, when I click the "Sign up" link, then I go to `/signup`.

**Priority:** Must-have
**Effort:** Small

### Story 3 — Session persists across reload

**Story:** As a signed-in user, I want my session to persist across reloads so that I don't have to log in every time.

**Acceptance criteria:**

- Given I am signed in and on `/feed`, when I reload the page, then I am still on `/feed` and the header still shows my name.
- Given I am signed in, when I close the tab and open `/` in a new tab, then I land on `/feed` without seeing `/login`.

**Priority:** Must-have
**Effort:** Small

### Story 4 — Log out

**Story:** As a signed-in user, I want to log out so that my session ends.

**Acceptance criteria:**

- Given I am signed in, when I click "Log out" in the header, then I land on `/login`.
- Given I have logged out, when I visit `/feed`, `/activities/new`, or `/me` directly, then I am sent to `/login`.
- Given I have logged out, when the app calls a protected API without a session, then the API responds with 401 and no activity data.

**Priority:** Must-have
**Effort:** Small

### Story 5 — Log a run or ride

**Story:** As an athlete, I want to log a run or ride with a title, distance, duration, and date so that my workout is recorded.

**Acceptance criteria:**

- Given I am signed in and on `/feed`, when I click "Log activity", then I go to `/activities/new` and see a form with "Sport" (Run or Ride, Run selected by default), "Title", "Distance (km)", "Hours", "Minutes", "Seconds", and "Date" (defaulting to today).
- Given I have filled in sport "Run", title "Foggy river loop", distance 7.2, duration 0 h 38 m 15 s, and today's date, when I click "Save activity", then I land on `/feed` and the first card shows "Foggy river loop", my name, "Run", "7.2 km", "38:15", and pace "5:19 /km".
- Given I save a ride of 40 km in 1 h 20 m 0 s, then its card shows speed "30.0 km/h" instead of pace.
- Given the title is empty, or distance or total duration is zero or missing, when I click "Save activity", then nothing is saved and I see the message "Please fill in a title, distance, and duration."
- Given I am on `/activities/new`, when I click "Cancel", then I return to `/feed` and nothing is saved.

**Priority:** Must-have
**Effort:** Medium

### Story 6 — See the shared feed

**Story:** As an athlete, I want to see a feed of all athletes' activities, newest first, so that I can see what everyone has been doing.

**Acceptance criteria:**

- Given I am signed in, when I open `/feed`, then I see activity cards from every athlete, including ones I did not log, ordered by activity date, newest first (ties broken by most recently saved first).
- Given an activity card, then it shows the athlete's name, sport, title, date, distance in km, duration, pace (runs) or speed (rides), and a kudos count.
- Given another athlete has just logged an activity, when I load or reload `/feed`, then their activity appears in date order.
- Given there are no activities yet, when I open `/feed`, then I see "No activities yet. Log the first one!" and the "Log activity" button.
- Given I am not signed in, when I visit `/feed`, then I am sent to `/login`.

**Priority:** Must-have
**Effort:** Medium

### Story 7 — Give kudos

**Story:** As an athlete, I want to give kudos to someone else's activity so that I can encourage them.

**Acceptance criteria:**

- Given I am signed in and see another athlete's activity with 2 kudos that I have not given, when I click its "Give kudos" button, then the count shows 3 and the button changes to "Kudos given".
- Given I have given kudos to an activity, when I reload `/feed`, then the count still includes my kudos and the button still shows "Kudos given".
- Given an activity is my own, then its card shows the kudos count but no "Give kudos" button.
- Given I click "Give kudos" twice quickly, then the count goes up by one only.

**Priority:** Must-have
**Effort:** Small

### Story 8 — See kudos counts and my kudos state

**Story:** As an athlete, I want to see how many kudos each activity has, and whether I have given kudos, so that I know the recognition landed.

**Acceptance criteria:**

- Given three different athletes have given kudos to my activity, when I open `/feed`, then my activity card shows "3 kudos".
- Given I gave kudos to an activity in an earlier session, when I log out, log back in, and open `/feed`, then that activity's button shows "Kudos given".
- Given an activity with no kudos, then its card shows "0 kudos".

**Priority:** Must-have
**Effort:** Small

## Should-have

### Story 9 — Take back kudos

**Story:** As an athlete, I want to take back kudos I gave by mistake so that the count stays honest.

**Acceptance criteria:**

- Given I have given kudos to an activity showing 3 kudos, when I click "Kudos given", then the count shows 2 and the button changes back to "Give kudos".
- Given I have taken back kudos, when I reload `/feed`, then the count and button stay in their updated state.

**Priority:** Should-have
**Effort:** Small

### Story 10 — Pace and speed worked out automatically

**Story:** As an athlete, I want to see pace for runs and speed for rides worked out automatically so that I don't have to calculate it.

**Acceptance criteria:**

- Given a run of 10 km in 50 m 0 s, then its card shows pace "5:00 /km".
- Given a ride of 25 km in 1 h 0 m 0 s, then its card shows speed "25.0 km/h".
- Given any activity, then the log form has no pace or speed field to fill in.

**Priority:** Should-have
**Effort:** Small

### Story 11 — My activities

**Story:** As an athlete, I want a "My activities" view with my total distance and activity count so that I can see my own progress.

**Acceptance criteria:**

- Given I am signed in, when I click "My activities" in the header, then I go to `/me` and see only my own activities, newest first.
- Given I have logged a 7.2 km run and a 40 km ride, then `/me` shows "2 activities" and "47.2 km total".
- Given I have no activities, then `/me` shows "0 activities", "0.0 km total", and "You haven't logged anything yet."

**Priority:** Should-have
**Effort:** Small

### Story 12 — Delete my activity

**Story:** As an athlete, I want to delete one of my own activities so that I can remove a mistake.

**Acceptance criteria:**

- Given I am on `/me`, when I click "Delete" on one of my activities and confirm the browser prompt, then the activity disappears from `/me` and from `/feed`, along with its kudos.
- Given an activity belongs to another athlete, then no "Delete" button is shown for it anywhere.
- Given I try to delete another athlete's activity through the API, then the API refuses with 403 and the activity remains.

**Priority:** Should-have
**Effort:** Small

## Nice-to-have

- As an athlete, I want to follow specific athletes so that my feed shows only people I care about.
- As an athlete, I want to comment on an activity so that I can say more than kudos.
- As an athlete, I want to edit an activity after saving so that I can fix a typo.
- As an athlete, I want to log other sports (swim, hike, walk) so that all my training is in one place.
- As an athlete, I want weekly totals and a streak counter so that I stay consistent.

## Edge cases to discuss

- An athlete logs an activity with a future date. Accept it as entered for MVP; it will sit at the top of the feed until that date passes.
- Very long titles. Cap at 100 characters so feed cards stay readable.
- Implausible numbers (a 500 km run). Accept for MVP; no sanity limits beyond "greater than zero".
- Two tabs open: kudos given in one tab won't show in the other until reload. Acceptable for MVP.
- Deleting an activity that others gave kudos to removes those kudos too.

## Questions for the team

1. Should the feed show a "Load more" button once it passes a certain size, or is showing the latest 50 activities enough for the demo group?
2. Should signup ask for a location or profile photo later, or is name and email all the profile we need?
