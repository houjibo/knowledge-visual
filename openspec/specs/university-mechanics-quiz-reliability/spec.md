# university-mechanics-quiz-reliability Specification

## Purpose
为大学力学五题练习提供逐题首次计分、明确物理适用条件和可恢复的完成保存行为，并保留当前选择与反馈，避免重复作答虚增完成记录。

## Requirements

### Requirement: Count different first answers in a complete round

The five-question mechanics practice SHALL retain each question's first answer and current choice, preserve them across navigation, permit correction without changing the first score, and save completion only after all five questions are answered and submitted with at least three first answers correct.

#### Scenario: Revisit and correct one question

- **WHEN** the learner repeatedly answers one question or corrects an initially wrong answer
- **THEN** the number of different first answers remains accurate
- **AND** a single repeated question cannot earn completion

### Requirement: State the physical conditions of each mechanics question

The practice SHALL state the relevant inertial frame and collision impulse condition, distinguish momentum constant throughout an interval from equal endpoint values, and ask for speed when using the nonnegative free-fall result.

#### Scenario: Select the general constant-momentum condition

- **WHEN** the learner reads the fifth question and its feedback
- **THEN** zero net external force throughout the interval has a single correct option
- **AND** endpoint equality alone is distinguished from constancy throughout the interval

### Requirement: Provide native answer controls and truthful save recovery

The practice SHALL provide keyboard answer buttons, retain feedback and focus when navigating, keep its nonessential decoration static, show a failed progress write, and permit retry after storage recovers without overwriting an invalid original record or unrelated progress.

#### Scenario: Retry saving a qualified round

- **WHEN** a qualified round cannot be persisted and the storage failure is subsequently resolved
- **THEN** the page reports the unsaved state before retry
- **AND** a successful retry saves mechanics progress, preserves other topics and restores completion after refresh
