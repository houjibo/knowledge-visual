# middle-buoyancy-quiz-reliability Specification

## Purpose
Keep the middle-school buoyancy exercise reliable by scoring four distinct first answers, preserving immutable first scores and separate historical completion, reporting storage failures and retries truthfully, and retaining native keyboard controls, complete narrow-screen questions and existing physics behavior. This finite practice contract does not imply measurement ability, whole curriculum coverage or learner attainment.

## Requirements

### Requirement: Distinct first answers determine the current round
The buoyancy exercise SHALL record the first answer for each of its four distinct questions and SHALL require all four first answers to be correct for current-round eligibility; repeated clicks, revealed corrections and mode changes SHALL NOT increase the score.

#### Scenario: Last question answered first
- **WHEN** a learner first answers the four questions correctly in any order
- **THEN** eligibility appears only after all four and the visible score is 4/4

#### Scenario: Wrong first answer and restart
- **WHEN** a learner changes a revealed wrong first answer or repeats one correct question
- **THEN** the first score remains fixed, and an explicit restart clears only the current round

### Requirement: Completion persistence is truthful and preserves history
The page SHALL distinguish current answers from historical completion, SHALL preserve existing timestamps, unrelated records and damaged original data, and SHALL claim a newly saved completion only after successful storage; failed storage SHALL allow an explicit retry of the eligible round.

#### Scenario: Storage failure then recovery
- **WHEN** an eligible round cannot be stored and storage later becomes writable
- **THEN** the page reports unsaved, preserves all first answers and saves only after explicit retry

#### Scenario: Historical completion exists
- **WHEN** a learner reloads or restarts with an existing historical record
- **THEN** the old timestamp remains and does not certify the fresh unanswered round

### Requirement: Exercise controls and explanations are usable
The exercise SHALL provide native keyboard buttons, visible focus, first-selection feedback and bounded explanations, SHALL state necessary physical conditions, and SHALL keep the status and options usable at 320px and wider widths.

#### Scenario: Keyboard first answer
- **WHEN** a learner uses Tab, Enter or Space on a question option
- **THEN** the first choice and feedback remain visible and focus is retained without horizontal clipping
