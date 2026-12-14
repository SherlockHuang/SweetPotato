## ADDED Requirements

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
