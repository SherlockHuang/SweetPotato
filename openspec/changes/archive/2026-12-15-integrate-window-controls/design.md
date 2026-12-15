## Context

The main timer and the mini timer are separate native windows. Only the main window has a system title bar.

## Goals / Non-Goals

Keep the wallpaper visible to the top edge, preserve desktop window operations and leave the application identity in the OS task switcher.

## Decisions

Use Tauri's undecorated window, drag region and window commands. Keep the header separate from the dashboard so controls remain reachable when focus hides the dashboard. Scope additional permissions to the main window.

## Risks / Trade-offs

The layout must fit a narrow window and still allow dragging. Check native window operations separately from browser layout tests.
