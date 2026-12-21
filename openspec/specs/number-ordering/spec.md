# number-ordering Specification

## Purpose
帮助学习者通过万以内数卡的升降序排列，比较相等与不等关系，并依据位数和第一个不同数位解释比较结果，理解相同数卡在排序中的位置。

## Requirements

### Requirement: Compare and order whole numbers

The page SHALL accept ordered number cards and check the comparison sign and place-value reason.

#### Scenario: Equal cards

- **WHEN** two cards have the same number
- **THEN** both cards can be selected and either order is accepted

#### Scenario: Change direction

- **WHEN** the learner changes the ordering direction
- **THEN** the previous ordering and comparison answers are cleared
