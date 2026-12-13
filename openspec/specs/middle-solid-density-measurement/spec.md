# middle-solid-density-measurement Specification

## Purpose

Enable middle-school learners to measure the density of one solid from its measured mass and two water levels and to interpret a source of measurement error.

## Requirements

### Requirement: Carry one measured solid through the experiment

The page SHALL keep the mass actually read from the balance and both observed cylinder levels attached to the same sample round. A new solid SHALL invalidate that round's inputs and conclusion and preserve separately identified completed records.

#### Scenario: Read the first solid and change sample

- **WHEN** the learner correctly weighs the first solid as 25.4 g and reads 22 mL before and 32 mL after full immersion
- **THEN** the learner can record 10 cm³ and 2.54 g/cm³ using those three observations, and changing sample requires fresh observations

### Requirement: Demand independent readings and an interpretation

The experiment SHALL require the learner to read each water level, calculate the displaced volume and density, and explain the direction of a bubble error before recording completion. Available text SHALL describe the same graduations as the diagram.

#### Scenario: Wrong or premature data

- **WHEN** the learner submits an empty or wrong reading, uses the final level as the solid volume, rounds the mass to whole grams, or selects an incorrect bubble effect
- **THEN** the page gives corresponding feedback and leaves later steps or the completed record unavailable until the current evidence is correct

### Requirement: Preserve page compatibility and the scope of the claim

The existing balance targets, calculator and stored progress SHALL remain usable. The new controls SHALL work by normal keyboard and pointer actions at desktop and narrow widths, and SHALL identify the conditions of the solid displacement model.

#### Scenario: Revisit or switch activities

- **WHEN** a learner switches to the independent calculator, opens an old completed page or returns to the current experiment
- **THEN** the page distinguishes the current sample's raw observations from independent inputs, earlier completed records and stored topic progress
