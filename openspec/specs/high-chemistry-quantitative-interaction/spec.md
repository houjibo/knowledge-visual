# high-chemistry-quantitative-interaction Specification

## Purpose

Allow learners to correct all quantitative practice answers consistently and read or adjust each experiment mode within the available screen width.

## Requirements

### Requirement: Allow consistent correction of each quantitative practice answer

Each of the three mole practice questions SHALL allow repeated pointer, touch and keyboard selections, and show feedback and a unique pressed state for its current answer.

#### Scenario: Correct an incorrect answer and revisit the practice mode

- **WHEN** a learner selects an incorrect answer, corrects it, and returns to practice from another mode
- **THEN** the selected answer, feedback and pressed state agree
- **AND** every option remains available for a further correction

### Requirement: Keep every experiment mode usable within the viewport

The chemistry experiment page SHALL fit its canvas, panel and controls within the available width in each mode, and keep quantitative readings visible while adjusting sliders.

#### Scenario: Change modes and quantitative values on a narrow screen

- **WHEN** a learner changes among all four modes at 320 pixels and adjusts quantitative sliders
- **THEN** the document fits the viewport and each displayed value stays within its horizontal bounds
- **AND** the visible values reflect the native slider inputs
