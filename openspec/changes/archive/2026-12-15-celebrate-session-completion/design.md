## Context

The timer thread signals a deadline and the main view also checks elapsed time. Both reach the same session finalizer.

## Goals / Non-Goals

Provide one sound and a visible break reminder. Do not start a break automatically or change system audio settings.

## Decisions

Restore a minimized view at the native deadline. Request the chime and foreground window from the single full-session branch after saving. Generate a short bell melody locally and play it on a worker thread. Keep the dialog usable without audio output.

## Risks / Trade-offs

OS focus policies may restrict activation. Keep the existing attention request. Handle audio device errors independently of session history.
