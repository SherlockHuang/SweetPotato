## ADDED Requirements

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
