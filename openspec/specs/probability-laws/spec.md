# probability-laws Specification

## Purpose
帮助学习者在六个等可能样本点组成的空间中选择事件并集、交集和对立事件，计算概率并解释重叠部分的重复计数与互斥边界。

## Requirements

### Requirement: Count event sets

The page SHALL check the sample points of the union, intersection and complement and their probability numerators.

#### Scenario: Overlapping events

- **WHEN** the learner adds probabilities without subtracting the overlap
- **THEN** the page requests the number of duplicated sample points

### Requirement: Reset event selections

The page SHALL clear selections and counts when the event pair changes.

#### Scenario: Change to mutually exclusive events

- **WHEN** the learner selects a new event pair
- **THEN** the previous answers and explanation are cleared
