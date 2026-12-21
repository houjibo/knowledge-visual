# property-inference Specification

## Purpose
帮助学习者根据给定物质的性质和反应记录推断候选组成，解释导电性与酸反应所提供的证据，并识别仅有溶解记录时的判断边界。

## Requirements

### Requirement: Infer composition from observations

The page SHALL check the candidate, its elements and the observation evidence.

#### Scenario: Insufficient evidence

- **WHEN** only solubility is recorded
- **THEN** the page accepts an insufficient-evidence judgment

#### Scenario: Change sample

- **WHEN** the learner changes the sample
- **THEN** the page clears the previous inference
