## ADDED Requirements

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
