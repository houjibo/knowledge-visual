## ADDED Requirements

### Requirement: Reveal responsible-publishing checks in prerequisite order

The page MUST initially show the platform-selection challenge without exposing the draft-review or withdrawal panels. A correct platform choice MUST reveal the draft-review panel. Correctly identifying the source, privacy, authorization and permission results MUST reveal the withdrawal panel. Incorrect answers MUST keep later stages hidden and MUST preserve retry feedback.

#### Scenario: Learner selects the suitable platform

- **WHEN** the learner confirms the school platform that matches the task's controlled audience and withdrawal needs
- **THEN** the draft-review panel becomes visible
- **AND** the progress meter reports one of three stages complete
- **AND** keyboard focus moves to the newly revealed stage heading

#### Scenario: Learner misses a pre-publication blocker

- **WHEN** any source, privacy, authorization or permission result is incorrect
- **THEN** the withdrawal panel remains hidden
- **AND** the learner receives feedback and can correct the review
- **AND** the progress meter does not advance

#### Scenario: Learner completes the three stages

- **WHEN** all three judgments are correct
- **THEN** the progress meter reports three of three stages complete
- **AND** the existing local completion behavior remains unchanged

### Requirement: Keep the first task compact and accessible

At entry the page MUST provide a visible short task, a native progress meter with a text count, and a concise notice that the example runs locally and must not receive real personal information. The page MUST preserve the audience, permission and withdrawal distinctions for all three platform choices. At a 320px viewport it MUST NOT overflow horizontally.

#### Scenario: Learner starts on a narrow screen

- **WHEN** the page is opened at 320px before interaction
- **THEN** the platform-selection task and its three choices are available
- **AND** the progress meter reports zero of three stages complete
- **AND** the safety notice remains visible
- **AND** the page has no horizontal overflow
