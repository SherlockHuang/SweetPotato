## ADDED Requirements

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
