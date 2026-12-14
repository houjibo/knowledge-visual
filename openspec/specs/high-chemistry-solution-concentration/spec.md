# high-chemistry-solution-concentration Specification

## Purpose

Let learners independently calculate amount and concentration from given mass and final solution volume, identify the volume meaning, and revise their own entries across three practice records.

## Requirements

### Requirement: Require the learner's own quantity and concentration conversion

The activity SHALL present a fixed mass, molar mass and final solution volume, require the learner to identify the meaning of V and enter amount, litres and concentration, and reveal the worked result after the entries agree.

#### Scenario: Correct the volume unit and concentration

- **WHEN** a learner uses the water volume meaning or enters millilitres as litres
- **THEN** the activity identifies the quantity to correct and keeps the worked result hidden
- **AND** valid decimal or fractional answers can complete the calculation

### Requirement: Preserve separate drafts and use a fixed volume scale

The activity SHALL retain separate drafts for its three records and display the successfully calculated solution volume on a common 0–1 litre scale.

#### Scenario: Compare the two salt records and revisit an answer

- **WHEN** a learner completes the 250 mL and 500 mL salt records, then revisits and edits a draft
- **THEN** the two represented volumes have a ratio of two and their concentrations agree with the given amounts
- **AND** each draft retains its own entries and an edited result requires checking again
