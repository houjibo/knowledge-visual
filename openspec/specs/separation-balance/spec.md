# separation-balance Specification

## Purpose
帮助学习者依据分离目标选择过滤后的回收方法，核对沙、盐和水在理想分离过程中的质量及蒸发与蒸馏的区别。

## Requirements

### Requirement: Check separation mass balance

The page SHALL check the masses of sand, salt and water in the filtrate before accepting a separation plan.

#### Scenario: Incorrect filtrate

- **WHEN** the learner includes sand in the filtrate or omits dissolved salt
- **THEN** the page requests a corrected mass balance

### Requirement: Match the recovery goal

The page SHALL accept distillation when water must be collected and allow either evaporation or distillation for solid recovery.

#### Scenario: Recover water

- **WHEN** the learner chooses to collect liquid water
- **THEN** the page requires distillation and a matching reason
