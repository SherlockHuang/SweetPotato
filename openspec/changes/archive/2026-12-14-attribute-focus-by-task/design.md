## Context

The main window owns session data. Older records store a task on the whole session.

## Goals / Non-Goals

Preserve the countdown, session count and historical records. Task selection does not retroactively reassign time.

## Decisions

Save the task ID with each interval, including explicit null for free focus. Read older pairs using the original task. Split only running intervals. The mini window sends the session start and selection to the main window. Reuse the interval clipping logic for selected chart bars.

## Risks / Trade-offs

A delayed panel selection could affect another session. Reject stale requests. Keep pauses out of all task totals and show an empty state for hours without work.
