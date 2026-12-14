## ADDED Requirements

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
