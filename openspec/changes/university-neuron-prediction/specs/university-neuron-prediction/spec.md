## ADDED Requirements

### Requirement: Predict three finite forward computations before checking
The neuron page SHALL provide three distinct given-parameter questions requiring a weighted sum, the sigmoid output's relation to 0.5 and a parameter change's output direction, without treating the task as network training.

#### Scenario: Zero input changes the effect of a weight
- **WHEN** a question changes a weight whose current input is zero
- **THEN** its reference output remains unchanged and feedback explains the given-case reason

### Requirement: Preserve first complete answers and assistance status
The practice SHALL retain the first complete raw answer and whether automatic calculation was viewed before it, separately from current corrections; invalid or incomplete submissions SHALL NOT consume the first answer.

#### Scenario: Correct an initially wrong answer
- **WHEN** the learner edits and correctly checks a previously submitted question
- **THEN** its first raw answer and assistance status remain unchanged while the current corrected result can pass

### Requirement: Record progress only after checked distinct questions and explicit confirmation
The automatic calculator SHALL NOT write theme progress; the three-question practice SHALL require all current answers to be correctly checked and explicitly confirmed before attempting the existing local theme mark.

#### Scenario: Save fails after qualification
- **WHEN** three current questions qualify and storage rejects the explicit record action
- **THEN** the page reports the theme mark was not saved, retains the answers and offers retry without erasing old records or claiming the answers themselves were persisted

### Requirement: Keep current practice and historical topic records distinct
The page SHALL preserve the original topic key and existing historical records, while clearing current-session practice on reload and explaining that raw answers and first attempts are only retained in the current page.

#### Scenario: Reopen a historically completed topic
- **WHEN** a previous theme mark exists and the page is reloaded
- **THEN** the current practice starts at zero checked questions and the historical mark is identified separately

### Requirement: Bind current materials to bounded evidence
The implementation SHALL preserve dated source and diagram reviews, add a current byte binding, verify ordinary and diagnostic operations separately, and retain all training and illustrative-outcome gaps.

#### Scenario: Independent forward questions are added
- **WHEN** the current material review is updated
- **THEN** the partial mechanism material can be explained more precisely while training, learned representations and illustrative outcome8 remain unclaimed
