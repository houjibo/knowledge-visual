# university-logic-set-interactive-learning Specification

## Purpose
界定大学集合与逻辑页面的五种交互模式、集合运算边界、命题与映射示例、测验反馈及完成条件，帮助学习者通过短任务和即时可视化理解抽象关系。

## Requirements

### Requirement: University logic-and-sets modes expose keyboard-operable tabs

The page MUST expose the five learning modes as semantic tabs with one selected tab stop, a keyboard-operable tab sequence, and a panel associated with the selected tab.

#### Scenario: Learner moves between modes with the keyboard

- **WHEN** the learner focuses a mode tab and presses an arrow key, Home, or End
- **THEN** the corresponding tab becomes selected and focused
- **AND** the panel identifies that tab as its label
- **AND** the matching mode is displayed

### Requirement: Exploration modes prioritize an action and provide accessible explanations

The set operations, proposition logic, mappings, and sufficient/necessary conditions modes MUST show a concise action prompt before their controls. Longer explanations MUST remain available from controls that start collapsed. Range controls MUST have visible programmatic labels, meaningful value announcements, and current values that stay synchronized with the visual result.

#### Scenario: Learner starts an exploration and opens its explanation

- **WHEN** the learner opens any of the four exploration modes
- **THEN** a short task prompt appears before the controls
- **AND** explanatory content starts collapsed and can be expanded from the keyboard or pointer
- **AND** visible range controls have associated labels and meaningful current values
- **AND** the canvas has an accessible summary of the current state

### Requirement: Exploration settings persist across modes

The page MUST retain each mode's learner-selected values and choices when the learner switches to another mode and returns.

#### Scenario: Learner returns to a changed exploration

- **WHEN** the learner changes a set size, logical proposition, mapping example, or condition example, switches to another mode, and returns
- **THEN** the previous values and selected example are restored
- **AND** the displayed calculations, active control state, and accessible canvas summary agree with those values

### Requirement: Selection controls expose their active state

Set operation, mapping, and condition example controls MUST expose which choice is active. The canvas summary and accompanying result MUST match that choice.

#### Scenario: Learner changes a set operation

- **WHEN** the learner selects a set operation
- **THEN** the selected control reports its active state
- **AND** the displayed formula and set result use the current set sizes and overlap
- **AND** the canvas summary describes that operation and result

### Requirement: Quiz feedback and first answers persist with explicit navigation

The page MUST retain each quiz question's first submitted answer and feedback across mode switches. It MUST provide explicit question navigation instead of timed automatic advancement. The quiz MUST preserve its eight questions, six-correct threshold, and `logic-set` progress key. Completion MUST require eight distinct answered questions and at least six correct first answers.

#### Scenario: Learner switches away after answering

- **WHEN** the learner submits the first answer to a quiz item, reads its feedback, switches to an exploration mode, and returns
- **THEN** the same question, submitted answer, feedback, and score remain visible
- **AND** the learner can advance explicitly after reviewing the feedback

#### Scenario: Learner reaches the quiz result

- **WHEN** the learner answers fewer than eight questions
- **THEN** the quiz does not display a completed result or record course progress
- **WHEN** the learner answers all eight questions and gets at least six correct
- **THEN** the result records completion under the existing `logic-set` key
- **WHEN** the learner answers all eight questions and gets fewer than six correct
- **THEN** the result remains incomplete and the learner can retry

### Requirement: Narrow layouts prioritize controls and remain operable

At 320px and 390px viewport widths, the mode controls and active panel MUST remain fully visible without horizontal page overflow. The active control panel MUST appear before the canvas. Primary buttons and range controls MUST provide at least 44 CSS pixels of touch height.

#### Scenario: Learner explores on a narrow screen

- **WHEN** the learner opens each mode at 320px or 390px width
- **THEN** the panel appears before the canvas
- **AND** the page has no horizontal overflow
- **AND** mode, quiz, and range controls remain visible and touch-operable
