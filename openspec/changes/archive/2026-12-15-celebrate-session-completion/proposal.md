## Why

The current completion message can be missed when the timer is behind another window. Users want an audible cue and a clear reminder to rest.

## What Changes

Bring the completion popup into view, celebrate the finished session and play a short original chime.

## Capabilities

### Modified Capabilities

- `focus`: Audible and visible feedback on natural completion.

## Impact

The Rust host handles window visibility and sound. The main view still owns session completion and rewards.
