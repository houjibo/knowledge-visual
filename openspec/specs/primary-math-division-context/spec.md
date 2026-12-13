# primary-math-division-context Specification

## Purpose

Let learners write division equations that answer the actual grouping question and connect a ten-based subtraction explanation to its displayed counters.

## Requirements

### Requirement: Interpret what the division story asks for

The writing exercise SHALL check the dividend, divisor and quotient against the quantities given and requested by the visible story, explain the unit of the quotient, and show multiplication back to the total.

#### Scenario: Ask for the number of equal groups

- **WHEN** the question gives 20 items and specifies four items in each group
- **THEN** 20 ÷ 4 = 5 is accepted as five groups and 20 ÷ 5 = 4 is rejected for that question
- **AND** when five groups are given instead, 20 ÷ 5 = 4 is accepted as four items per group

### Requirement: Preserve readable feedback and coherent ten-based representations

Each submitted round SHALL be scored once, remain readable until the learner advances and support keyboard use at a narrow width. The subtraction prompt SHALL describe the same ten-based decomposition that the steps and counters show.

#### Scenario: Read a corrected response on a narrow display

- **WHEN** a learner submits a complete integer equation or works through a subtraction that crosses ten
- **THEN** the objects and ten counters fit the visible content width, and subtraction first takes the subtrahend from ten before adding the unused ones
- **AND** incomplete or fractional inputs award no score
