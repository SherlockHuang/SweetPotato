## Context

The main window owns session state and sends deadlines to Rust.

## Goals / Non-Goals

Keep the existing mini window size and support long titles. Task editing stays in the dashboard.

## Decisions

The mini window sends a pause or resume request to the main window. Persist the pause timestamp and focused intervals. Cancel the native deadline during a pause and reschedule on resume. Read older sessions as a single interval.

## Risks / Trade-offs

Pauses can span calendar boundaries. Clip each focused interval separately and count the session only once.
