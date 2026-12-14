## Context

The repository starts empty. A focus reminder needs to stay visible over other desktop applications.

## Goals / Non-Goals

Support Windows, macOS and Linux. Accounts, cloud sync and mobile distribution are out of scope.

## Decisions

Use Tauri for native windows and bundled HTML, CSS and JavaScript for the interface. The main window owns one persisted deadline and derives remaining time from the clock. The compact window reads shared state. Keep session history local. Split elapsed time at local calendar boundaries and count sessions by start date. Weeks begin Monday.

## Risks / Trade-offs

System clock changes affect the deadline. Cap recorded time at the plan. Window managers can override always-on-top requests. Local data depends on the webview profile.
