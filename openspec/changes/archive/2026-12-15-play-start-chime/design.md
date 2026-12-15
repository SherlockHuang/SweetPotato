## Context

The main timer owns session creation. The mini timer mirrors it.

## Goals / Non-Goals

Give Start a distinct cue. Keep resume and recovery silent.

## Decisions

Trigger a separate native command after starting. Share the completion bell synthesis and background playback without bringing the window forward.

## Risks / Trade-offs

If no audio device is available, log the error and continue timing.
