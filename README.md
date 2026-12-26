# Pomodoro

A browser-based focus timer. Set a focus duration and break schedule, start the
clock, and it automatically moves between focus and break phases.

## Guest tasks

The todo panel is available without an account. Guest tasks are stored in this
browser under the versioned `pomodoro:guestTasks:v1` localStorage key. Pending
tasks are carried forward to the local calendar date when the app opens or the
date changes; completed and cancelled tasks remain in history and are not carried
forward. Guest tasks remain on the device until they are imported or explicitly
discarded.

After a successful login or signup session, the app can offer to import guest
tasks into the signed-in account. Import is retried safely: tasks are identified
by their stable guest IDs rather than by title, and the database migration
`20261226000000_guest_task_import.sql` adds durable import identifiers. Existing
account tasks are not overwritten. The local records are removed only after the
corresponding import is confirmed; partial failures remain available for retry.
Choosing "Not now" keeps tasks locally and suppresses the prompt for the current
session/account.

Guest task persistence depends on browser localStorage. Private browsing,
blocked storage, storage quota limits, or clearing browser data can prevent or
remove local persistence. The app reports storage failures when possible.

## Clock behavior

### Default settings

When the home page opens, the timer is configured for:

- **Focus:** 25 minutes
- **Break:** 5 minutes
- **Long break:** 10 minutes (used in **Short + long** mode)
- **Break schedule:** **Single break**

The time fields let you change these durations before or while the timer is
paused. Focus can be set from 10 minutes to 2 hours 30 minutes. A break can be
no longer than the focus duration. In **Short + long** mode, the long break
must be at least twice as long as a short break; if necessary, the app raises
the long-break value to meet that minimum.

### Starting, pausing, and ending

1. Choose the focus duration and break schedule. Set the break durations shown
   for that schedule.
2. Select **Start focus session**. The clock starts immediately at the full
   focus duration.
3. Select **Pause** to stop the countdown. Select **Resume** to continue from
   the displayed time.
4. Select the square **End session** button to stop and return to the initial
   focus phase. Ending a session also resets the completed-cycle count to zero.

While the clock is running, the setup fields and break-schedule selector are
disabled. While paused, they are editable. Changing a setting while paused
recreates the timer at the new full focus duration and resets its current
phase/break-sequence progress. The completed-cycle count is retained unless
the session is ended.

### Break schedules and cycles

**Single break** repeats this sequence:

```text
Focus → Break → Focus → Break → …
```

In this mode, the single **Break** duration is used. **Short + long** repeats
focus sessions with short breaks, then takes a long break:

```text
Focus → Short break → Focus → … → Long break → Focus → …
```

The number of short breaks before each long break depends on the configured
focus duration:

- Focus shorter than one hour: **3 short breaks**, then a long break.
- Focus of one hour or longer: **2 short breaks**, then a long break.

After a long break ends, the short-break sequence starts over. A cycle is
counted as complete when a break ends and the next focus session begins. This
applies to both short and long breaks; a focus phase by itself does not
increment the count.

### Countdown and display

The clock stores the current phase, remaining seconds, and short-break progress.
While running, a one-second interval subtracts one second from the remaining
time. At zero, it switches automatically to the next phase and loads that
phase's configured duration; the timer keeps running. The circular indicator
shows the fraction remaining in the current phase, and the label identifies
the phase and whether the timer is in progress.

Durations are parsed from `HH:MM:SS` into seconds and displayed in the same
format. The parser clamps durations to at least one second, including a break
configured as zero. The countdown is driven by browser intervals rather than
a wall-clock deadline, so browser background throttling or a suspended tab can
make it run late. Timer state is held in the page and is not saved across a
reload. A four-note chime lasting about 1.5 seconds plays whenever the timer
transitions between a focus phase and a break phase, in either direction.
Starting or resuming the timer activates browser audio; if audio is unavailable
or blocked, the timer continues and displays a warning. The app does not
currently send desktop notifications.

## Running locally

The React/Vite application is in the `pomodoro` directory.

```sh
cd pomodoro
npm install
npm run dev
```

Other useful commands, run from that directory:

```sh
npm run build
npm run lint
npm run preview
```

## Authentication

The application also includes login and signup flows backed by Supabase
authentication. Configure the Supabase environment values required by the app
before using those flows. The focus clock itself works independently of signing
in.

## Project architecture

The React application source is in `pomodoro/src`. Each source file has one of
these responsibilities:

```text
pomodoro/src/
├── App.jsx                         Defines the application routes and route guards.
├── App.css                         Styles the timer dashboard, account screens, and responsive layouts.
├── index.css                       Sets global styles, typography, and shared base rules.
├── main.jsx                        Mounts the React app and wraps it in the authentication provider.
├── components/
│   ├── Clock.jsx                   Runs the focus/break countdown and renders timer controls and progress.
│   └── auth/
│       ├── LoginBox.jsx            Provides the login form and handles validation and sign-in feedback.
│       └── SignupBox.jsx           Provides the signup form and handles validation and signup feedback.
├── context/
│   └── AuthContext.jsx             Shares the current user, auth status, and auth actions across the app.
├── lib/
│   └── supabaseClient.js           Creates the configured Supabase client.
├── pages/
│   ├── GuestRoute.jsx              Restricts login and signup pages to signed-out visitors.
│   ├── Home.jsx                    Renders the timer setup/dashboard and account menu.
│   ├── Login.jsx                   Wraps the login form as a route page.
│   ├── ProtectedRoute.jsx          Restricts account-only routes to signed-in users.
│   └── Signup.jsx                  Wraps the signup form as a route page.
├── services/
│   └── authService.js              Implements Supabase signup, login, logout, and session/user lookups.
└── utils/
    ├── time.js                     Converts between timer strings and seconds.
    └── transitionSound.js          Activates browser audio and plays the timer phase-change chime.
```
