## Why

The floating window needs a way to finish work without opening the dashboard.

## What Changes

Replace the visible close control with End. Keep the mini timer preference for the next session.

## Capabilities

### Modified Capabilities

- `focus`: End the current session from the mini timer.

## Impact

The mini timer sends the request to the main window, which owns session history.
