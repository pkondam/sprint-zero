# Reference brief — Strava

**Company URL:** https://www.strava.com
**Repo URL:** not provided
**Language(s):** n/a

---

## What it does

Strava is a fitness-tracking app that doubles as a social network for runners, cyclists, and other endurance athletes. Athletes record workouts (by GPS on a phone or watch, by syncing a device such as Garmin or Apple Watch, or by entering them manually), and each workout becomes an "activity" that is shared to followers. Followers see activities in a feed and react with kudos (a one-tap "nice work") and comments. The problem it solves is motivation and accountability: training alone is easier to stick with when friends see it and cheer you on. It runs on a freemium model, with a free tier that covers logging and the social network and a paid subscription for deeper analysis and competition features.

## Core user flow

1. An athlete signs up and creates a profile.
2. The athlete logs a workout: picks a sport (run, ride, etc.), and enters or records distance, duration, date, and a title. Manual entry is a first-class path, reached from the "+" button on the feed.
3. The activity is saved and shows pace or speed derived from distance and duration.
4. The activity appears in the home feed for the athlete and their followers, newest first, alongside other athletes' activities.
5. Other athletes give kudos (one per person per activity) and optionally leave comments; the owner sees the kudos count rise.
6. The athlete views their own profile with a list of past activities and simple totals.

## How it works (high level)

- An activity is the central record: one athlete, one sport, a distance, a moving time, a start time, a title, and optional description and visibility setting.
- A follow graph decides whose activities appear in a feed; activities can be public, followers-only, or private.
- Kudos and comments are separate records attached to an activity, each tied to the athlete who gave them.
- GPS traces are matched against user-created segments to produce leaderboards; device integrations push activities in automatically.

## Feature inventory

| Feature | What it does |
|---------|--------------|
| Signup / login | Account creation and sign-in, including social sign-in |
| Athlete profile | Name, photo, location, list of activities, totals |
| Manual activity entry | Log a workout by typing sport, distance, duration, date, title |
| GPS recording | Record an activity live using the phone's GPS |
| Device sync | Auto-import activities from Garmin, Apple Watch, Wahoo, Polar, etc. |
| File upload | Upload GPX/FIT/TCX files from other devices |
| Activity detail | Single activity page with stats, pace/speed, description, kudos, comments |
| Route maps | Map of the GPS route on each activity |
| Activity feed | Chronological feed of your and followed athletes' activities |
| Kudos | One-tap appreciation on an activity, with a visible count and list of givers |
| Comments | Threaded text comments on an activity |
| Follow / followers | Follow other athletes so their activities enter your feed |
| Privacy controls | Per-activity visibility (everyone, followers, only me) and privacy zones |
| Posts and photos | Non-activity posts and photos attached to activities |
| Segments | User-defined road/trail sections with timed leaderboards (KOM/QOM) |
| Clubs | Groups with their own feed, members, and leaderboards |
| Challenges | Monthly distance/time challenges with badges |
| Weekly stats | Weekly distance/time totals and progress on the profile |
| Goals | Custom distance or time goals (paid) |
| Training plans | Structured run/ride plans (paid) |
| Routes | Create, save, and download routes for navigation (paid) |
| Heatmaps | Personal and global heatmaps of where people exercise |
| Relative Effort / fitness analysis | Heart-rate-based effort scores and fitness trends (largely paid) |
| Beacon | Live location sharing with chosen safety contacts |
| Subscription | Paid tier unlocking analysis, routes, leaderboards; family plan option |
| AI insights | Recently reported conversational/AI summaries of workout history for subscribers |
| Public API | Third-party apps read and write activities, kudos, comments |

## Who it's for

The person setting it up is an individual athlete creating their own account, often connecting a watch or bike computer. The end user is that same athlete plus the friends and followers who scroll the feed and give kudos.

## Things worth flagging

- The social loop (log, feed, kudos) runs entirely on manually entered data, so a simplified version can drop GPS, maps, and device sync without breaking the core experience.
- Segments, clubs, and subscriptions are excluded in `docs/scope.md`; they are listed above only so the decisions document can record them as cuts.
- Kudos is deliberately lightweight: one per athlete per activity, no negative reaction, toggleable. That constraint matters for the data model (a unique pair of athlete and activity).
- Pace (for runs) and speed (for rides) are derived from distance and duration, not entered; the sport type decides which one to show.
- AI integration: Strava has reportedly added AI-generated workout insights for subscribers. Not needed for this build.

Sources: [Wikipedia](https://wikipedia.com/wiki/Strava), [BikeRadar guide](https://www.bikeradar.com/advice/fitness-and-training/strava-your-complete-guide), [Trusted Reviews explainer](https://www.trustedreviews.com/explainer/what-is-strava-4259841), [TechRadar on pricing](https://www.techradar.com/health-fitness/strava-is-still-the-best-training-app-for-runners-and-cyclists-but-its-getting-expensive), [Strava support: manual activities](https://support.strava.com/en-us/articles/15402188-how-do-i-upload-a-manual-activity-to-strava), [Strava API reference](https://developers.strava.com/docs/reference/).
