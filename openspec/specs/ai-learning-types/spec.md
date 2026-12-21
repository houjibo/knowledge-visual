# ai-learning-types Specification

## Purpose
帮助学习者根据给定的方法证据区分人工智能、机器学习与深度学习，核对分类依据并识别信息不足和预训练推理的情形。

## Requirements

### Requirement: Distinguish AI learning approaches

The page SHALL let learners classify given methods and select supporting evidence, including insufficient information.

#### Scenario: Select a case

- **WHEN** the learner changes the case
- **THEN** the page clears the prior category and evidence

#### Scenario: Check a classification

- **WHEN** the learner submits a category and evidence
- **THEN** the page checks both and provides feedback

#### Scenario: Model unavailable

- **WHEN** the case model fails to load
- **THEN** the page explains the failure and leaves the original calculator available
