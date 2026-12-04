# Stridely — PRD

_Built with Sprint Zero. Reference: Strava. Level: MVP._

## 1. Problem statement

People who run and ride on their own find it hard to stay consistent. A workout nobody sees is easy to skip. Strava showed that a simple loop (log a workout, have friends see it, get a bit of recognition) keeps athletes coming back. Stridely is a small, original take on that loop for a group of friends or a team that wants the social motivation without the GPS hardware, maps, competition, or subscription that come with a full fitness platform. This MVP proves the loop works end to end with real accounts and real saved data.

## 2. Goals

- Enable a new athlete to sign up and log their first run or ride in under two minutes.
- Enable any signed-in athlete to see a newly logged activity in the shared feed immediately after saving it, with no page refresh beyond the save itself.
- Enable an athlete to give kudos to someone else's activity in one click, with the count updating right away.
- Make sure every logged activity and every kudos is still there after logging out, closing the browser, and logging back in.

## 3. Non-goals

- GPS maps: no route maps, no live GPS recording, no GPX/FIT file upload. Activities are typed in by hand.
- Segments and leaderboards.
- Clubs.
- Subscriptions, paid tiers, or any paywalled feature.
- Device sync (Garmin, Apple Watch, Wahoo, etc.).
- Following specific athletes. At this level the feed shows every athlete's activities.
- Comments, photos, and non-activity posts.
- Challenges, goals, training plans, heatmaps, effort or fitness analysis, Beacon, and AI insights.
- Editing an activity after it has been saved.
- Social sign-in and password reset.

## 4. Users & use cases

Maya runs four mornings a week before work. After a 7 km loop she opens Stridely on her laptop, picks "Run", types in the distance and time, gives it the title "Foggy river loop", and saves. It appears at the top of the feed with her pace worked out for her. By lunchtime three teammates have given it kudos, and she sees the count when she checks in.

Daniel coaches a small cycling group. He doesn't log much himself, but he scrolls the feed each evening to see who rode, and gives kudos to everyone who got out. One click per activity, and his athletes know he noticed.

Priya is new to the group. She signs up with her email, sees the feed is already full of her teammates' activities, logs a short ride to join in, and gives kudos to two runs on her way out. When she comes back the next day she is still signed in.

## 5. User stories

### Must-have

1. As a new user, I want to sign up with email and password so that I can access the product.
2. As a returning user, I want to log in so that I can see my own data.
3. As a signed-in user, I want my session to persist across reloads so that I don't have to log in every time.
4. As a signed-in user, I want to log out so that my session ends.
5. As an athlete, I want to log a run or ride with a title, distance, duration, and date so that my workout is recorded.
6. As an athlete, I want to see a feed of all athletes' activities, newest first, so that I can see what everyone has been doing.
7. As an athlete, I want to give kudos to someone else's activity so that I can encourage them.
8. As an athlete, I want to see how many kudos each activity has, and whether I have given kudos, so that I know the recognition landed.

### Should-have

9. As an athlete, I want to take back kudos I gave by mistake so that the count stays honest.
10. As an athlete, I want to see pace for runs and speed for rides worked out automatically so that I don't have to calculate it.
11. As an athlete, I want a "My activities" view with my total distance and activity count so that I can see my own progress.
12. As an athlete, I want to delete one of my own activities so that I can remove a mistake.

### Nice-to-have

13. As an athlete, I want to follow specific athletes so that my feed shows only people I care about.
14. As an athlete, I want to comment on an activity so that I can say more than kudos.
15. As an athlete, I want to edit an activity after saving so that I can fix a typo.
16. As an athlete, I want to log other sports (swim, hike, walk) so that all my training is in one place.
17. As an athlete, I want weekly totals and a streak counter so that I stay consistent.

## 6. Acceptance criteria

**1. Sign up**
Given I am on the signup page and not signed in, when I enter a name, a valid email that is not already registered, and a password of at least 8 characters and submit, then my account is saved, I am signed in, and I land on the feed.

**2. Log in**
Given I have an account, when I enter my email and correct password on the login page and submit, then I am signed in and land on the feed, which shows activities saved in earlier sessions.

**3. Session persistence**
Given I am signed in, when I reload the page or close and reopen the browser tab, then I am still signed in and see the feed without entering my password again.

**4. Log out**
Given I am signed in, when I click "Log out", then my session ends, I land on the login page, and visiting the feed address sends me back to the login page.

**5. Log an activity**
Given I am signed in, when I choose "Run" or "Ride", enter a title, a distance in kilometres greater than zero, a duration in hours, minutes, and seconds greater than zero, and a date, and click save, then the activity is saved under my name and I return to the feed with my new activity at the top.

**6. Feed**
Given I am signed in, when I open the feed, then I see activities from every athlete, newest first by activity date, each showing the athlete's name, sport, title, date, distance, duration, pace or speed, and kudos count. Given I am not signed in, when I try to open the feed, then I am sent to the login page.

**7. Give kudos**
Given I am signed in and viewing another athlete's activity in the feed, when I click the kudos button, then the kudos is saved, the count goes up by one, and the button shows that I have given kudos. Clicking again does not add a second kudos from me. I cannot give kudos to my own activity: the button is not shown or is disabled on my activities.

**8. Kudos count and state**
Given kudos have been given, when any signed-in athlete loads the feed, then each activity shows the correct total, and activities I have given kudos to show the "given" state, including after logging out and back in.

## 7. Risks & assumptions

**Risks**

- The data layer is local SQLite on one machine, so the app is a single-machine demo. Athletes on other computers cannot share a feed unless it is deployed.
- An unfiltered feed of every athlete works for a small group but will get noisy past a few dozen people; following is the obvious next step.
- Authentication uses the app's own signup and login with a self-issued token; there is no password reset, so a forgotten password means a new account.

**Assumptions**

- [ASSUMPTION] Only two sports, Run and Ride, are needed for the MVP.
- [ASSUMPTION] Distances are entered and shown in kilometres; pace shows as minutes per km and speed as km/h.
- [ASSUMPTION] All activities are visible to all signed-in athletes; there are no privacy settings.
- [ASSUMPTION] The product name "Stridely" is a working title and can change without affecting the build.

## 8. Open questions

- Should a later version add miles as a unit preference for athletes outside metric countries?
- When the group grows, should the feed switch to following-only, or offer both a "Following" and an "Everyone" tab?

## 9. Success metrics

- **Leading:** share of new signups who log a first activity in the same session; share of activities that receive at least one kudos within 24 hours.
- **Lagging:** share of athletes who log an activity in at least three separate weeks of their first month.
