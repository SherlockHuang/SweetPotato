# Working on SweetPotato

## Scope and communication

These rules apply throughout the repository. Follow the language of the user's first substantive request unless they ask to switch. Ignore pasted code and logs when identifying that language. Use the Humanizer and English conversation coach skills when available. Keep coaching out of project files.

## Where to start

Read the relevant OpenSpec requirements and the entry point for the behavior under review. Check the branch and working tree before editing. Expand the search only when a dependency or ownership boundary is unclear.

- `src/` owns native windows, the single-instance guard and deadline notifications.
- `web/focus.mjs` defines the session and calendar rules. `web/app.mjs` owns state changes. The mini timer reads shared state.
- `tests/` covers the model and browser interactions. The README lists build commands and desktop checks.
- `openspec/specs/` holds current contracts. Keep proposals, design decisions, deltas and tasks under `openspec/changes/`.

## Changes and verification

Use the OpenSpec flow for new behavior. Validate the change in strict mode before implementation, track tasks as they finish and archive completed changes to update the specs. For a fix that restores existing behavior, keep the contract intact.

Use UTF-8 without a BOM. Preserve unrelated formatting. Run rustfmt, Clippy and the relevant tests. Edit source files directly and let tools generate lockfiles and schemas. Keep machine-specific settings, credentials and local user data out of Git.

Respect the requested scope. Keep analysis-only work read-only. Complete authorized implementation and verification without repeatedly asking permission. Preserve existing changes, inspect the staged diff and commit or push only when requested.

Report what changed, the checks that ran and the gaps that remain. Distinguish browser checks from native desktop tests and name the platforms actually tested.
