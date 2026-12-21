# event-independence Specification

## Purpose
帮助学习者通过有限等可能样本空间计算交集概率与概率乘积，结合放回与不放回的有序结果分别判断事件独立性和互斥性。

## Requirements

### Requirement: Compare event independence

The page SHALL check counts and probabilities from ordered draws before accepting independence and exclusivity judgments.

#### Scenario: Sampling without replacement

- **WHEN** the learner chooses a draw without replacement
- **THEN** the table excludes repeated balls and the answers reflect the reduced sample space

#### Scenario: Switch experiment

- **WHEN** the learner changes the experiment
- **THEN** the page clears previous counts and judgments
