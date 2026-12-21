# ai-rational-behavior Specification

## Purpose
帮助学习者依据给定目标和示例中的人类选择比较动作，识别目标最优与类人行为可以同时成立，并理解动作证据的解释边界。

## Requirements

### Requirement: Compare behavior criteria

The page SHALL compare a selected action with the stated optimum and the example human choice.

#### Scenario: Tied optimum

- **WHEN** multiple actions share the best score
- **THEN** the page accepts each as optimal and separately checks the human choice

#### Scenario: Change scenario

- **WHEN** the learner selects a different scenario
- **THEN** the page clears the previous action and classification
