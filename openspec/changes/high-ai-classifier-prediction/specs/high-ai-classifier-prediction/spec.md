## ADDED Requirements

### Requirement: Show numeric coordinates and the rule for the inspected point
The page SHALL provide readable numeric axes and HTML coordinate information, and SHALL show each practice point with its own given threshold without revealing its class before checking.

#### Scenario: Inspect a given point near the boundary
- **WHEN** a learner selects one of the three given practice points
- **THEN** its coordinates and threshold agree with the diagram and the class remains a learner choice

### Requirement: Keep first answers separate from current corrections
The page SHALL check the sum, comparison relation and class together, retain the first complete answer separately, and revoke current qualification after an edit.

#### Scenario: Correct a complete wrong answer
- **WHEN** a learner checks a wrong class and later corrects it
- **THEN** the current result can become correct while the first answer remains recorded as wrong

#### Scenario: Return to an unfinished point
- **WHEN** a learner changes the selected point and returns
- **THEN** that point retains its draft and its independent first-answer record

### Requirement: Save finite practice only after qualified explicit submission
The page SHALL require all three current answers to be checked and correct and an explicit submit action before saving the current round, with truthful retryable persistence and separate historical-record feedback.

#### Scenario: View only the automatic sample evaluation
- **WHEN** a learner evaluates the eight supplied samples
- **THEN** the metrics update without saving independent practice completion

#### Scenario: A qualified save fails
- **WHEN** storage rejects a qualified explicit submission
- **THEN** the page reports the unsaved result, retains eligibility and allows retry without overwriting corrupt historical data

### Requirement: Preserve exploration and static delivery
The page SHALL preserve the eight-sample exploration, native keyboard and touch actions, drafts across exploration resets, and file and subpath delivery while keeping fixed exercises distinct from actual training and learner attainment.

#### Scenario: Explore another threshold and revisit practice
- **WHEN** the learner changes or resets the exploration threshold
- **THEN** the selected practice problem keeps its own given parameters and draft
