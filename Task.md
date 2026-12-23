
<!-- # Version: 0.1.0

- add react router DONE
- add signup/login page DONE
- add long break and short break timers DONE
- add funtionality to automatically set duration of break and study according to total available time user have POSTPOND FOR NOW
- add signout functionality DONE
- add sounds    DONE -->

<!-- ## version: 0.2.0

- add functionality to automatically set duration of break and study according to total available time user have POSTPOND FOR NOW( later going to this so it adjusts according to user's behaviour)
- add todo tasks
- add daily/weekly/monthly statistics
- add leaderboard
- heat map.

### how it will work

1. data of user to store in database: name, email, password, country, daily pt, weekly pt, monthly pt, total pt, weekly streak, monthly streak, each day net study time, break time, total time spent, tasks(task name, completed or not).
2. each day user can get maximum of 20 points. divided into 4 sections:
   -(at least 3 tasks are needed) 7points for completing all tasks set for that session. if user is unable to complete all tasks, use will get (number of tasks completed/total number of tasks)*7 points to the nearest integer. ( for less than 3 tasks, user will get 2 points each hour of study sesion capping at 12 points)
   - 6 points for how may hours of the day user was in a session. 1 pt for every hour. after more then 6 hours, users points  will be capped at 6.
   - 3 points for daily show up.
   - 4 points for streaks. a streaK of 3 days will give 2 pts, a streak of 4 days will give 3 pts.
3. heat map will be based on pts.
4. there will be a todo box where user can add tasks for the day, if a task lelft incomplete, it will be carried forward to the next day. user can also delete tasks from the todo box.
5. leaderboard will be based on pts, there will be two type of leaderboard: global and local(country), and in these two there will be two sections: daily and monthly.
it will only show case users name and pts, no other information will be shown. at max top 10 users will be shown in leaderboard. and on above rank of our current user will be displayed.
6. a session will end if user has completed all tasks. -->

# Pomodoro – Version 0.2.0: Feature Documentation

The goal of version 0.2.0 is to transform the existing Pomodoro timer into a study productivity platform with task management, progress tracking, statistics and gamification.

## 1. Todo / Task Management ONGOING

- Users can create tasks for their daily study schedule.
- Each task can be marked as completed or deleted.
- Incomplete tasks automatically carry forward to the next day.
- Completed tasks remain in the database for historical statistics.
- Users can select tasks to include in a particular study session.
- Daily tasks and session-specific tasks are tracked separately.

## 2. Task-Based Study Sessions

- Users start a study session with their selected tasks.
- The existing Pomodoro timer manages focus and break phases.
- Users can mark tasks as completed while the timer is running.
- When all tasks assigned to the current session are completed:
  - The timer automatically stops.
  - The session is marked as completed.
  - Actual focus time, break time and completed cycles are recorded.
- If no tasks are assigned, users can still use the timer and end the session manually.

## 3. Daily Points System

Users earn points based on four categories, with different rules depending on their number of daily tasks.

### A. Users with 3 or More Daily Tasks

| Category | Maximum Points |
|---|---:|
| Task completion | 7 |
| Focus hours | 6 |
| Daily show-up | 3 |
| Streak | 4 |
| **Total** | **20** |

**Task completion (7 points):**

- Points are proportional to the percentage of completed daily tasks.
- Formula:

  `round((completed_tasks / total_tasks) * 7)`

**Focus hours (6 points):**

- 1 point for every completed hour of focused study.
- Maximum 6 points.
- Paused time and break time do not count.

### B. Users with Fewer Than 3 Daily Tasks

Instead of separate task-completion and focus-hour points:

- 2 points for every completed hour of focused study.
- Maximum 12 points.
- Daily show-up and streak points remain unchanged.

**Maximum daily score: 19 points.**

### C. Daily Show-up (3 Points)

- Users must complete at least 10 minutes of focused study to receive 3 points.

### D. Streak (4 Points)

| Consecutive Study Days | Points |
|---|---:|
| 1–2 days | 0 |
| 3 days | 2 |
| 4 days | 3 |
| 5+ days | 4 |

- A study day requires at least 10 minutes of focused study.
- Missing a day resets the streak.

**Important scoring rules:**

- Points are calculated once per user per calendar day, not separately for every session.
- Focus time is accumulated across all sessions during the day.
- For users with fewer than 3 daily tasks, alternative effort points replace both task and focus points.
- Daily points are calculated securely on the database side.

## 4. Daily / Weekly / Monthly Statistics

Create a separate statistics dashboard displaying:

- Total focused study time.
- Number of completed sessions.
- Tasks completed versus total tasks.
- Daily points earned.
- Current study streak.
- Weekly study hours.
- Monthly study hours.
- Task completion percentage.
- Historical study performance.

All statistics will be generated using recorded study sessions, tasks and daily points.

## 5. Heatmap

- Display a GitHub-style contribution heatmap.
- Each square represents one calendar day.
- Colour intensity depends on the points earned that day.

| Daily Points | Heatmap Intensity |
|---|---|
| 0 | No activity |
| 1–5 | Very low |
| 6–10 | Low |
| 11–15 | Medium |
| 16–20 | High |

- Hovering over a square displays:
  - Date.
  - Focus time.
  - Task completion.
  - Points earned.

## 6. Leaderboard

There will be two leaderboard categories:

### A. Global Leaderboard

- Users compete with participants worldwide.

### B. Country Leaderboard

- Users compete with participants from their selected country.

Each category will have two ranking periods:

- **Weekly leaderboard**
- **Monthly leaderboard**

### Display Rules

- Display a maximum of 10 users in the leaderboard.
- Show only:
  - User display name.
  - Rank.
  - Points.
- If the current user isn't in the top 10, display their current rank and the user immediately above them.
- Leaderboard participation should be optional.

## 7. Database and Data Storage

Supabase will store the information required for these features.

| Table | Information Stored |
|---|---|
| `profiles` | Display name, country, timezone and leaderboard preferences |
| `tasks` | Task descriptions, status, dates and carry-forward relationships |
| `study_sessions` | Start/end times, focus time, break time and session status |
| `session_tasks` | Relationship between study sessions and assigned tasks |
| `daily_stats` | Daily focus time, completed tasks, points and streak information |

### Database Rules

- All user-specific data will be protected using Supabase Row Level Security (RLS).
- Points and leaderboard calculations will be handled securely on the database side.
- Weekly, monthly and heatmap data will be calculated using daily statistics.
- Historical task and study-session records will be retained for accurate statistics.
- Users will only be able to access and modify their own private records.
- Only the necessary public information will be exposed to leaderboard participants.

---

# Future Features (Postponed)

## 8. Smart Session Planner

- Users enter the total time they have available to study.
- The application automatically generates a complete study schedule.
- It determines:
  - Focus duration.
  - Short-break duration.
  - Long-break duration.
  - Break schedule/mode.
  - Number of focus sessions.
- The generated schedule must fit within the user's available time.
- The timer automatically stops when the planned schedule finishes.

## 9. Behaviour-Based Adaptive Planner

This will be an extension of the Smart Session Planner.

- The application observes users' historical study behaviour.
- It analyses:
  - Completed focus sessions.
  - Interrupted sessions.
  - Actual versus planned break durations.
  - Study patterns.
  - Focus consistency.
- It identifies the user's preferred and most consistently completed focus durations.
- It gradually personalizes focus and break recommendations.
- It provides explanations for its recommendations.
- Users can always override suggested settings.

Initially, this will use a rule-based recommendation algorithm rather than an external AI API.

AI-generated explanations and insights can be introduced later.

---

# Recommended Development Order

| Order | Feature |
|---|---|
| 1 | Supabase database design and RLS |
| 2 | Todo/task management |
| 3 | Task carry-forward |
| 4 | Study session tracking |
| 5 | Automatic session termination |
| 6 | Daily points calculation |
| 7 | Statistics dashboard |
| 8 | Heatmap |
| 9 | Global and country leaderboards |
| 10 | Smart Session Planner |
| 11 | Behaviour-Based Adaptive Planner |

---

# Overall Architecture

The application will follow this data flow:

```text
             SUPABASE AUTH
                   |
                   v
                PROFILE
                   |
          +--------+--------+
          |                 |
          v                 v
      TODO SYSTEM       STUDY TIMER
          |                 |
          |                 v
          |           STUDY SESSIONS
          |                 |
          +--------+--------+
                   |
                   v
               DAILY STATS
                   |
          +--------+--------+
          |        |        |
          v        v        v
       HEATMAP  STATISTICS  LEADERBOARD
                              |
                              v
                           RANKINGS

       HISTORICAL STUDY DATA
                   |
                   v
              SMART PLANNER
                   |
                   v
             ADAPTIVE PLANNER
```

**Core architectural principle:** Study sessions, daily tasks and session-specific tasks should remain separate concepts in the database. All statistics, scoring, heatmaps and leaderboards should build upon reliable historical data rather than maintaining separate tracking systems.
