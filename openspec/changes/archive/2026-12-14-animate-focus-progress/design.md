## Context

The main and floating timers already share a deadline and pause state.

## Goals / Non-Goals

Keep the digits, controls and menu legible. No external shader downloads or new animation loop.

## Decisions

Use small CSS lights at the edges of the timer, an SVG gradient on the hand and a CSS line with a glowing tip. Both views derive progress from the same time calculation. Play the ripple on the completion dialog backdrop.

## Risks / Trade-offs

Motion can distract. Dim and pause effects during breaks and suppress decorative animation when the system requests reduced motion.
