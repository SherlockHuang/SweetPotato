## ADDED Requirements

### Requirement: Start chime
The desktop app SHALL play a short, distinct chime once when a new focus session starts without delaying timing.

#### Scenario: Start a session
- **WHEN** the user presses Start while idle
- **THEN** the timer starts and requests one start chime

#### Scenario: Continue an existing session
- **WHEN** a session resumes, reloads or changes task
- **THEN** the start chime stays silent
