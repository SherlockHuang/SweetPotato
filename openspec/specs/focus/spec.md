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

### Requirement: Pause and resume
The user SHALL be able to pause and resume from either timer without counting paused time toward tasks, achievements or statistics.

#### Scenario: Pause across a deadline
- **WHEN** a user pauses and reopens the app after the original deadline
- **THEN** both timers retain the remaining time until the user resumes or ends the session

#### Scenario: End while paused
- **WHEN** a paused session ends
- **THEN** only focused intervals count and the session counts once

### Requirement: Mini timer task preview
The mini timer SHALL display the selected task title and make the full text available on hover.

#### Scenario: No task selected
- **WHEN** a free session has open tasks
- **THEN** the timer labels the first open task as next without assigning it to the session

### Requirement: End from the mini timer
The mini timer SHALL offer an End button that finishes the displayed session and closes the panel without disabling floating mode.

#### Scenario: End while running or paused
- **WHEN** the user presses End in the mini timer
- **THEN** the main timer returns to idle and records focused time once, excluding breaks

#### Scenario: Start again
- **WHEN** the user starts another session after ending from the panel
- **THEN** the mini timer appears again and ignores stale End requests for the previous session

### Requirement: Focus overview
Statistics SHALL show a bar chart and rank tasks by recorded focus duration for the selected period.

#### Scenario: Daily distribution
- **WHEN** a user reviews a day
- **THEN** hourly bars split focus at hour boundaries and exclude paused time

#### Scenario: Compare dates
- **WHEN** a user selects the last seven days, a calendar week or a month
- **THEN** daily bars include empty dates and add up to the displayed period total

#### Scenario: Review another period
- **WHEN** the user moves to a previous period
- **THEN** the chart, totals, ranking and details all reflect that period

### Requirement: Task changes during focus
Either timer SHALL allow choosing an open task or free focus without resetting the countdown.

#### Scenario: Switch during a session
- **WHEN** the user switches tasks in either window
- **THEN** both windows show the selection and only subsequent focus time accrues to it within the same session

#### Scenario: Switch while paused
- **WHEN** the user changes tasks while paused
- **THEN** the new task starts accruing time only on resume

### Requirement: Time selection
Statistics SHALL list tasks and their focused durations for the selected hour or date.

#### Scenario: Inspect a bar
- **WHEN** the user selects a bar
- **THEN** only intervals within that bar contribute to the task list and the user can return to the whole period

### Requirement: Compact controls
The main timer SHALL group the task selector and independent actions below the dial. Both windows SHALL provide named icon buttons for pause, resume and end and a styled task popup.

#### Scenario: Choose a task in the mini window
- **WHEN** the user selects a task or dismisses the popup
- **THEN** the mini timer returns to its compact size and keeps the countdown running

### Requirement: Focus transitions
The app SHALL hide secondary widgets on focus entry and restore the previous layout on exit, respecting reduced motion.

#### Scenario: Return to the dashboard
- **WHEN** a session ends
- **THEN** the previous dashboard preference and idle controls return

### Requirement: Ambient focus effects
The app SHALL show fireflies around the main timer, glow at the dial hand and an elapsed progress line on the mini timer during a session.

#### Scenario: Pause and resume
- **WHEN** the user pauses and resumes
- **THEN** the lights dim and stop moving during the break and both progress indicators resume from the same fraction

#### Scenario: Complete a session
- **WHEN** the countdown finishes naturally
- **THEN** the completion dialog shows a brief outward ripple that an early stop does not trigger

#### Scenario: Reduced motion
- **WHEN** the system requests reduced motion
- **THEN** decorative animations stop while both timers still indicate elapsed progress

### Requirement: Custom background
Users SHALL be able to preview and apply a local background image to the main timer, adjust dimming and restore the original fern background.

#### Scenario: Apply an image
- **WHEN** a user applies a valid local image and reopens the app
- **THEN** the main timer displays the saved image and dimming without needing the original file

#### Scenario: Cancel or reject an image
- **WHEN** the user cancels the preview or selects an unreadable file
- **THEN** the existing background and focus history remain unchanged

#### Scenario: Restore the default
- **WHEN** the user restores the original and applies the change
- **THEN** the app removes the custom image and uses the fern background after restart

### Requirement: Completion notification
The desktop app SHALL show a congratulatory break reminder with focused time and play one cheerful chime when a session finishes naturally.

#### Scenario: Finish while minimized
- **WHEN** a running session reaches its deadline while minimized
- **THEN** the timer window is restored with a dismissible reminder and newly earned achievements

#### Scenario: Duplicate deadline signals
- **WHEN** the UI and native timer both observe the same completion
- **THEN** only one chime is requested and one session is saved

#### Scenario: Early stop
- **WHEN** a user ends a session before its deadline
- **THEN** the completion chime and break reminder do not trigger

#### Scenario: Audio unavailable
- **WHEN** no output device is available
- **THEN** the completion popup still appears and the session remains recorded

### Requirement: Integrated main window controls
The main window SHALL show the timer background up to the top edge without a visible system title bar or in-app logo and title.

#### Scenario: Manage the timer window
- **WHEN** the user is viewing the timer or dashboard
- **THEN** the header offers a draggable area and accessible minimize, maximize or restore, and close controls

#### Scenario: Focus with the dashboard hidden
- **WHEN** the user starts a session
- **THEN** the timer retains its window controls while hiding secondary widgets

### Requirement: Start chime
The desktop app SHALL play a short, distinct chime once when a new focus session starts without delaying timing.

#### Scenario: Start a session
- **WHEN** the user presses Start while idle
- **THEN** the timer starts and requests one start chime

#### Scenario: Continue an existing session
- **WHEN** a session resumes, reloads or changes task
- **THEN** the start chime stays silent
