# desktop-build Specification

## Purpose
Keep local and CI release builds in the same directory on Windows, macOS and Linux.

## Requirements

### Requirement: Consistent release output
The desktop build scripts SHALL build the locked release in the repository's target/release directory and return a failure status on error.

#### Scenario: Windows double-click
- **WHEN** a user opens build.bat in Explorer
- **THEN** the script builds sweet-potato.exe and waits for the user to read the result

#### Scenario: POSIX shell
- **WHEN** a user invokes build.sh with sh from another directory
- **THEN** the script builds sweet-potato relative to the project root

#### Scenario: Custom Cargo cache location
- **WHEN** CARGO_TARGET_DIR points elsewhere
- **THEN** both scripts still use the project's target/release directory
