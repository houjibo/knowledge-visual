# primary-math-place-value Specification

## Purpose

Show pupils how ten groups of a thousand form one ten-thousand and how four nines carry, using aligned decimal digits, readings and counting rods.

## Requirements

### Requirement: Show one ten-thousand as a decimal place

The first-stage number explorer SHALL display the same integer from 0 through 10000 in its numeral, spoken Chinese reading, five ordered place digits, place values and counting rods.

#### Scenario: Carry and borrow across four nines

- **WHEN** the learner starts from 9999 and adds one
- **THEN** the displayed number is 10000, the reading is 一万 and only the ten-thousands rod carries one bead
- **AND** subtracting one restores four nines in their respective places

### Requirement: Honor the full amount on each enabled counting step

The explorer SHALL offer only counting steps whose full stated amount fits within the supported range, with normal keyboard and narrow-screen operation.

#### Scenario: Count ten groups of a thousand

- **WHEN** the learner adds 1000 ten times from zero
- **THEN** each action adds exactly 1000 and the tenth action shows one ten-thousand
- **AND** positive steps are disabled at the upper endpoint while valid negative steps remain available
