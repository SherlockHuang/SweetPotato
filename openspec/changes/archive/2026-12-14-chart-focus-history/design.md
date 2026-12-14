## Context

Sessions can include breaks and cross midnight. Older records have a single interval.

## Goals / Non-Goals

Keep previous and next navigation and history details. Report focus tasks only. Do not collect OS application usage.

## Decisions

Clip existing intervals to each chart bucket. Use local calendar dates for daily buckets and elapsed hours within a day. Rank tasks by focused time within the selected period. Keep empty buckets so the timeline is continuous.

## Risks / Trade-offs

Calendar days can have different lengths. Stop at the next local midnight and test totals across transitions.
