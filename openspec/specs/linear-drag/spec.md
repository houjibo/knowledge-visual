# linear-drag Specification

## Purpose
帮助学习者在低速线性阻力的二维模型中分析阻力与速度分量的方向，计算指定时刻速度并判断终端速度的分量。

## Requirements

### Requirement: Explore velocity components

The page SHALL show horizontal and downward velocity components for a selected mass and time.

#### Scenario: Change mass

- **WHEN** the learner changes the mass
- **THEN** the time constant, curves and terminal velocity change and prior answers clear

### Requirement: Check terminal conditions

The page SHALL check the drag direction, selected velocity components and terminal velocity.

#### Scenario: Incorrect direction

- **WHEN** the learner selects a direction inconsistent with the velocity
- **THEN** the page requests a revised direction before accepting the answer
