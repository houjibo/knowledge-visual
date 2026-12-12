## Purpose

Support six explicitly conditioned thermodynamics questions with independently preserved first answers and editable current choices, native keyboard correction, and manually submitted practice completion whose persisted state is reported truthfully without claiming course mastery or independent assessment.

## ADDED Requirements

### Requirement: Unique answers retain physical conditions

The lesson SHALL state the units, work convention and applicable system or state conditions for its six questions and SHALL distinguish a state-function enthalpy change from general process heat.

#### Scenario: First-law answer is unambiguous

- **WHEN** the learner reads the first-law single-choice question
- **THEN** work by the closed system is positive, overall kinetic and potential energy changes are neglected, and only one offered expression is correct

### Requirement: First answers and current corrections remain separate

The lesson SHALL preserve each first choice independently of current choices, allow native keyboard correction, and restore selections across question and mode navigation.

#### Scenario: All initially incorrect answers are corrected

- **WHEN** a learner first answers all six questions incorrectly and then corrects them
- **THEN** the first score remains zero and the current score becomes six, without automatically saving progress

### Requirement: Completion requires explicit current verification

The lesson SHALL save a finite practice record only after all six current answers are correct and the learner explicitly submits the round, with first and corrected results separately described.

#### Scenario: Submitted answers are edited

- **WHEN** a learner changes any choice after checking the round
- **THEN** the current verification and save-retry eligibility are revoked until another qualified explicit submission

### Requirement: Persistence feedback reflects the write result

The lesson SHALL report failed writes truthfully, retain corrupt raw storage and other topic records, permit a valid retry, and distinguish existing records from the current round.

#### Scenario: Storage becomes writable after failure

- **WHEN** a qualified submission fails to persist and the valid storage later becomes writable
- **THEN** a learner can explicitly retry saving without a false saved badge or overwriting another topic
