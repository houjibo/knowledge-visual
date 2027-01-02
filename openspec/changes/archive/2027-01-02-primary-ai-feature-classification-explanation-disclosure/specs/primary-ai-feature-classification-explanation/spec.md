## Purpose
This change defines a brief visible boundary and an optional, keyboard-accessible explanation for the classroom fruit classifier while preserving prediction and progress behavior.

## ADDED Requirements

### Requirement: Explain the classroom classifier on demand
The page SHALL keep a concise statement visible that its fruit examples are fictional and its classification rule is a simple voting exercise. It SHALL provide a closed-by-default native disclosure for the detailed vote-count explanation, model limits and reference link.

#### Scenario: Learner compares predictions before reading more
- **WHEN** the feature-classification page first loads
- **THEN** the learner can see the prediction and the short simulation boundary
- **AND** the detailed explanation is collapsed
- **AND** opening or closing it does not change prediction results or progress

#### Scenario: Learner opens the explanation with a keyboard
- **WHEN** the learner focuses the explanation summary and presses Enter or Space
- **THEN** the native disclosure opens or closes
- **AND** the control has a visible focus indicator and remains usable at a 320px viewport
