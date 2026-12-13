# primary-safe-sharing Specification

## Purpose

Help primary pupils choose appropriate fictional records for different recipients, obtain scoped permission and credit the contributor before completing their two sharing cards.

## Requirements

### Requirement: Revise a sharing draft against its audience and permission

The activity SHALL allow pupils to choose from fictional records, ask for a contributor's permission, identify their source, and inspect the draft for the selected audience.

#### Scenario: Share two observations with the class

- **WHEN** the pupil selects both requested observations, obtains permission for the class, includes the contributor's credit, leaves out private or unapproved material, and selects the class
- **THEN** the draft shows the two observations with the permitted audience and source, and the pupil can advance to the family task

#### Scenario: Credit does not expand permission

- **WHEN** a pupil includes a class-only contribution in the family draft, even with its correct credit
- **THEN** the page explains the mismatch and the pupil can remove that contribution and keep their own observation

#### Scenario: Inspect and correct a draft

- **WHEN** the draft contains private information, another pupil's unapproved material, or a different audience from the task
- **THEN** the activity explains the relevant choice and lets the pupil edit the current draft and check it again

### Requirement: Complete the local learning activity

The activity SHALL be reachable from primary computer studies and retain one valid local topic completion after both distinct tasks have been checked successfully.

#### Scenario: Complete both fictional cards

- **WHEN** the learner correctly completes the class and family tasks in order
- **THEN** primary computer studies and the homepage count one completion, including on a later visit, while a partial attempt adds none

#### Scenario: Continue offline or with unavailable browser storage

- **WHEN** the learner opens the packaged local file or learning progress cannot be written
- **THEN** the learner can still operate both tasks and receive the outcome, and the page accurately reports whether progress was saved
