# liquid-density Specification

## Purpose
帮助学习者依据同一容器的空载与装液读数计算液体质量和密度，结合体积单位解释计算过程，并判断将容器质量计入液体质量时对密度结果的影响。

## Requirements

### Requirement: Measure liquid density

The page SHALL guide learners through the empty and filled readings of the same vessel and check the liquid mass, volume and density.

#### Scenario: Container mass included

- **WHEN** the learner uses the total mass as the liquid mass
- **THEN** the page requests subtraction of the empty vessel mass

#### Scenario: Change sample

- **WHEN** the learner changes the sample after completing a record
- **THEN** the page clears the inputs and retains the completed record
