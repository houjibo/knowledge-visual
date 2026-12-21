# pulley-constraint Specification

## Purpose
帮助学习者依据不可伸长绳的长度约束和理想滑轮的张力关系，建立两个物块的运动方程并计算带方向的加速度，检查方程是否满足绳长约束。

## Requirements

### Requirement: Explore pulley constraints

The page SHALL show the linked displacement of a free rope end and a moving pulley.

#### Scenario: Move the pulley

- **WHEN** the learner changes the pulley displacement
- **THEN** the free end moves in the opposite direction twice as far

### Requirement: Solve the coupled equations

The page SHALL check the force and acceleration constraints and the signed acceleration of block two.

#### Scenario: Change the masses

- **WHEN** the learner changes a mass
- **THEN** the page clears the previous answer and checks the new solution
