## ADDED Requirements

### Requirement: Keep the full abacus and its place labels readable
The page SHALL bound the displayed size of each practice abacus and separate all five place-value labels from the frame at desktop and narrow widths.

#### Scenario: Inspect the full five-rod diagram
- **WHEN** a learner opens representation, reading or challenge practice
- **THEN** the whole diagram and its 万、千、百、十、个 labels fit the content width with space below the frame

#### Scenario: Scroll to inspect the diagram
- **WHEN** a learner scrolls a narrow page to the diagram or completion status
- **THEN** the local navigation does not cover the inspected content

### Requirement: Keep the representation task and native controls available
The page SHALL show the target, full five-rod diagram, digit controls and check entry together at a 1280 by 900 desktop viewport, and preserve usable sequential scrolling on narrow screens.

#### Scenario: Compare a chosen number with the actual target
- **WHEN** a learner uses the native digit controls to represent 602 or 10000 and checks a different displayed target
- **THEN** feedback reports the actual chosen number without changing the target or awarding a correct answer

#### Scenario: Correct the chosen number with keyboard controls
- **WHEN** the learner clears the rods and enters the actual target
- **THEN** the diagram and controls agree, the correct check counts once, and the existing next-question, mode and timer behavior remains available
