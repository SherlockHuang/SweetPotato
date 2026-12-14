## Context

The mini window is 240 by 68 pixels. A custom list needs extra space.

## Goals / Non-Goals

Keep the countdown and task accounting unchanged. Preserve keyboard access, tooltips and the user's dashboard preference.

## Decisions

Share a dark task list with a checkmark and keyboard navigation. Expand the native mini window for the list and restore it on dismissal. Group the main controls in a segmented pill below the dial. Fade secondary elements and center the timer during focus. Respect reduced motion.

## Risks / Trade-offs

Near the bottom of a screen the panel may need to move up. Limit menu height and scroll long lists.
