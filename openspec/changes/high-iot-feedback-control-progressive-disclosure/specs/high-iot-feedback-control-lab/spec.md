## ADDED Requirements

### Requirement: Stage later IoT challenges progressively

The page MUST keep the feedback-comparison task visible and operable on initial load. The existing deployment and autonomy tasks MUST be placed behind separate native disclosures that are collapsed initially. Each disclosure summary MUST identify the task that it opens. Opening or closing a disclosure MUST NOT change task completion or stored progress.

#### Scenario: Start the feedback comparison immediately

- **WHEN** the learner opens the page
- **THEN** scenario and target controls, prediction choices and comparison action are available without opening a disclosure
- **AND** the deployment and autonomy summaries are visible with their task bodies collapsed

#### Scenario: Open a later task by pointer or keyboard

- **WHEN** the learner activates either later-task summary with a pointer, Enter or Space
- **THEN** the named task and its controls become available
- **AND** the task can be closed again using the same native summary control

#### Scenario: Disclosure state is independent of completion

- **WHEN** the learner opens or closes either later task without completing its activity
- **THEN** the three-task completion record and stored progress remain unchanged
