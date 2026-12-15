## ADDED Requirements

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
