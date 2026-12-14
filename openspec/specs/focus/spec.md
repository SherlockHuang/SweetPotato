# focus Specification

## Purpose
Help people focus on one task at a time and review how much time they spent working or studying.

## Requirements

### Requirement: Focus sessions
The app SHALL offer a configurable countdown, Start and End controls and an optional floating timer enabled by default.

#### Scenario: Start and stop
- **WHEN** a person starts a session and ends it early
- **THEN** the timer stops, the floating panel closes and only elapsed time counts

#### Scenario: Reopen after deadline
- **WHEN** a running session reaches its deadline while the app is closed
- **THEN** reopening records the planned duration once and shows completion feedback

### Requirement: Personal tasks
Users SHALL be able to add a task, select it for focus and review completed tasks.

#### Scenario: Finish work
- **WHEN** a user marks a task done
- **THEN** it appears in completed tasks with its recorded focus time

### Requirement: Progress and achievements
The app SHALL show daily, weekly and monthly session counts and elapsed time, announce newly earned achievements and retain them for review.

#### Scenario: Cross midnight
- **WHEN** a session crosses local midnight
- **THEN** each day receives its share of time and the start day receives the session count

#### Scenario: Earn a milestone
- **WHEN** a user completes a first full session
- **THEN** the app congratulates them and keeps the achievement after restart
