# scalar-work Specification

## Purpose
帮助学习者用二维向量的分量计算恒力做功，理解垂直位移时的零功以及力缩放时功的变化，并通过分步订正核对计算。

## Requirements

### Requirement: Calculate constant force work

The page SHALL let the learner calculate component products and their sum for a selected displacement.

#### Scenario: Perpendicular displacement

- **WHEN** the learner selects the perpendicular displacement
- **THEN** the page checks both signed component products and zero total work

### Requirement: Check force scaling

The page SHALL check the sign of work and the work after doubling the force.

#### Scenario: Incorrect scaling

- **WHEN** the learner enters an incorrect doubled work
- **THEN** the page requests a revised result
