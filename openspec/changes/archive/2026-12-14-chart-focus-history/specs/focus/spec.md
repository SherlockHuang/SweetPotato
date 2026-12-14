## ADDED Requirements

### Requirement: Focus overview
Statistics SHALL show a bar chart and rank tasks by recorded focus duration for the selected period.

#### Scenario: Daily distribution
- **WHEN** a user reviews a day
- **THEN** hourly bars split focus at hour boundaries and exclude paused time

#### Scenario: Compare dates
- **WHEN** a user selects the last seven days, a calendar week or a month
- **THEN** daily bars include empty dates and add up to the displayed period total

#### Scenario: Review another period
- **WHEN** the user moves to a previous period
- **THEN** the chart, totals, ranking and details all reflect that period
