# quadratic-plot Specification

## Purpose
让初中学习者通过自己计算、输入五个函数值并在坐标网格观察点，订正描点错误后再核对二次函数的开口方向与对称轴；能力范围限三组固定表达式和指定横坐标，不推断一般系数推理或学习者达成。

## Requirements

### Requirement: Plot quadratic function points

The page SHALL plot the five learner-entered function values on a coordinate grid.

#### Scenario: Incorrect point

- **WHEN** a learner enters an incorrect function value
- **THEN** the page requests substitution of the corresponding x

### Requirement: Check opening and symmetry

The page SHALL check the opening direction and axis before displaying the completed curve.

#### Scenario: Change the expression

- **WHEN** the learner changes the expression
- **THEN** the page clears the previous points and answers
