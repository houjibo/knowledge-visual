# inquiry-process Specification

## Purpose
帮助学习者围绕可比较的化学反应条件提出问题和预测，设计控制变量的比较方案，利用重复记录形成有适用条件的解释并提出改进建议。

## Requirements

### Requirement: Design a comparison

The page SHALL collect a question, prediction and matched comparison before displaying simulated records.

#### Scenario: Unmatched controls

- **WHEN** the learner selects a comparison with unmatched controls
- **THEN** the page requests a controlled comparison before generating records

### Requirement: Interpret and revise evidence

The page SHALL preserve the prediction during interpretation and clear the records when the learner restarts.

#### Scenario: Restart a comparison

- **WHEN** the learner restarts and chooses a different variable
- **THEN** the previous records and report are cleared and a new comparison can be designed
