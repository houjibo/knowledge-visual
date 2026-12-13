# primary-science-object-sorting Specification

## Purpose

Let primary pupils group the same objects by visible colour or face shape, correct their choices and compare both classifications.

## Requirements

### Requirement: Classify the same objects using an observable feature

The primary science materials lesson SHALL let the pupil choose either colour or face shape, assign every displayed object independently, receive feedback about their own grouping and revise only the choices they want to change.

#### Scenario: Compare two ways of grouping the same objects

- **WHEN** the pupil groups the four sample pieces by colour and by shape in either order
- **THEN** the lesson keeps a separate checked record for each criterion and shows how one object belongs to different groups under the two rules

#### Scenario: Correct an incomplete or mixed grouping

- **WHEN** an object is unassigned or a pupil uses the wrong criterion for one piece
- **THEN** feedback identifies the missing piece or the relevant observed feature and keeps the pupil's choices editable
- **AND** changing a previously checked answer withdraws that record until the pupil checks it again

### Requirement: Use the activity through the existing materials lesson

The activity SHALL work with native keyboard controls, visible colour cues and text equivalents for the shapes, and preserve the existing materials, practice, quiz and saved progress behaviour.

#### Scenario: Classify with a keyboard in the static edition

- **WHEN** the learner opens the materials lesson as a static file or under a subpath and uses the grouping controls in a 320 CSS pixel viewport
- **THEN** the groups and feedback remain readable without horizontal scrolling and the grouping exercise does not mark the quiz as passed
