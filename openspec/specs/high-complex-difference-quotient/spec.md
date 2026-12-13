# high-complex-difference-quotient Specification

## Purpose

Help learners compute and check ordered differences and quotients of complex numbers, including the conditions on the divisor.

## Requirements

### Requirement: Predict the difference or quotient of the two displayed numbers

The high school complex-number lesson SHALL let learners submit both rectangular components of the ordered difference or quotient using the two current slider operands, with equivalent integer, decimal and fractional inputs graded exactly.

#### Scenario: Correct a reversed difference or an incorrect quotient

- **WHEN** a learner submits an incorrect answer and then revises the components
- **THEN** the feedback identifies what to revisit and accepts the correct components
- **AND** the accepted difference identifies the vector from the second point to the first, while the accepted quotient is checked by multiplication by the divisor

### Requirement: Judge the division domain and keep feedback attached to the current problem

The lesson SHALL allow a learner to judge that a quotient is undefined, explain the zero-divisor cases, and accept a zero numerator with a nonzero divisor.

#### Scenario: Change a number after checking

- **WHEN** a learner changes either operand or switches arithmetic operations after receiving feedback
- **THEN** the old result is cleared and the new problem can be checked with keyboard controls
- **AND** completing this practice is independent of the existing ten-question progress record
