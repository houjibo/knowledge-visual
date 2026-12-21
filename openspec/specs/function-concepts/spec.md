# function-concepts Specification

## Purpose
帮助学习者在连续和离散的实际数量关系中识别常量、自变量和因变量，结合图像选择对应关系式并解释函数值的意义。

## Requirements

### Requirement: Explore function representations

The page SHALL show a graph and accept the variables, constant, rule, trend and value for the selected context.

#### Scenario: Read a value

- **WHEN** the learner selects an input and submits the matching value
- **THEN** the page explains the output and its units in context

### Requirement: Distinguish discrete inputs

The page SHALL display only allowed input points for the discrete context and reset answers when switching contexts.

#### Scenario: Change context

- **WHEN** the learner switches from continuous drainage to item pricing
- **THEN** the graph shows discrete points and previous answers are cleared
