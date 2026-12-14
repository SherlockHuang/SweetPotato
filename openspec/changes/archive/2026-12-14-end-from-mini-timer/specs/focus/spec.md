## ADDED Requirements

### Requirement: End from the mini timer
The mini timer SHALL offer an End button that finishes the displayed session and closes the panel without disabling floating mode.

#### Scenario: End while running or paused
- **WHEN** the user presses End in the mini timer
- **THEN** the main timer returns to idle and records focused time once, excluding breaks

#### Scenario: Start again
- **WHEN** the user starts another session after ending from the panel
- **THEN** the mini timer appears again and ignores stale End requests for the previous session
