## Context

The close button used to disable floating mode.

## Goals / Non-Goals

End a running or paused session in one click. Leave the main window visibility toggle and OS window shortcuts unchanged.

## Decisions

Send the displayed session start timestamp with the event. Use the existing stop function when it matches.

## Risks / Trade-offs

A delayed or repeated event must not end a later session or save a duplicate.
