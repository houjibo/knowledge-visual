# pythagorean-learning Specification

## Purpose
定义初中勾股定理主题页的完成证据、应用题订正与键盘页签行为，保留现有页面地址和进度标识，同时明确自动化验收不能替代课程覆盖与真实学习者验证。

## Requirements

### Requirement: Progress reflects learner actions

The page MUST NOT mark the topic complete during initialization, from default values, or from revealing a hint or answer. It MUST mark completion only after three distinct eligible learning actions, and the existing middle-school progress key MUST remain unchanged.

#### Scenario: Open without action

- **WHEN** a learner opens the topic in a fresh session
- **THEN** the topic remains incomplete
- **AND** the page does not write a completion record

#### Scenario: Reveal support without answering

- **WHEN** a learner opens a hint or views an explanation
- **THEN** that action alone does not count as a completed learning activity

#### Scenario: Complete distinct activities

- **WHEN** a learner changes a side length, correctly checks a right-triangle claim, correctly solves an application problem, or submits a valid custom calculation
- **THEN** each distinct activity counts once
- **AND** the page records completion only after three distinct activities
- **AND** the record survives a reload using the existing slug

### Requirement: Application problems require an answer

The application panel MUST ask the learner to enter an answer before showing the solution. Incorrect and empty answers MUST remain retryable and MUST NOT count toward completion. A correct answer MUST show the calculation and units.

#### Scenario: Incorrect application answer

- **WHEN** the learner submits an incorrect or empty response
- **THEN** the page identifies that another attempt is needed
- **AND** it keeps the correct result hidden

#### Scenario: Correct application answer

- **WHEN** the learner submits an answer within the problem's stated precision
- **THEN** the page gives specific positive feedback and shows the calculation with units
- **AND** the application activity counts only once

### Requirement: Topic panels support keyboard navigation

The page MUST expose its four panels as semantic tabs and MUST support pointer and keyboard selection with visible focus and selected state.

#### Scenario: Keyboard panel change

- **WHEN** a learner focuses a tab and presses an arrow key
- **THEN** focus and the selected panel move together
- **AND** the selected state is programmatically exposed

#### Scenario: Narrow screen

- **WHEN** a learner opens the page at a 320 CSS-pixel viewport
- **THEN** the page has no horizontal overflow
- **AND** the application answer control remains available
