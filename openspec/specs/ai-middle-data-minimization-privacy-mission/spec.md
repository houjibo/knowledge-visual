# ai-middle-data-minimization-privacy-mission Specification

## Purpose
Define the privacy-preserving cleanup task on the middle-school information-minimization page, including its visible progress, keyboard operation, non-persistence boundary and unchanged recommendation behavior.

## Requirements

### Requirement: Privacy cleanup is a compact, keyboard-accessible task

The information-minimization page MUST present removal of five synthetic, unnecessary recommendation fields as a visible task with a progress count. The progress count MUST derive from current checkbox state, MUST reset on reload, and MUST NOT change the recommendation output. Longer decision steps MAY be collapsed in a native disclosure. A concise instruction against entering real personal information MUST remain visible.

#### Scenario: Removing extra fields advances only the current task

- **WHEN** a learner unchecks one or more extra synthetic fields
- **THEN** the visible cleanup count MUST update to match the current checkboxes
- **AND** the recommendation MUST remain unchanged
- **AND** the field choices MUST NOT be persisted or sent over the network

#### Scenario: Keyboard and narrow viewport remain usable

- **WHEN** a learner uses a keyboard to open or close the reasoning disclosure and remove fields at 320px viewport width
- **THEN** native disclosure and checkbox controls MUST remain operable
- **AND** the page MUST NOT scroll horizontally

#### Scenario: Completion remains scoped to the example

- **WHEN** all five extra fields are removed
- **THEN** the existing local topic-completion behavior MUST remain unchanged
- **AND** the page MUST describe the result as applying to this fixed book-recommendation example
