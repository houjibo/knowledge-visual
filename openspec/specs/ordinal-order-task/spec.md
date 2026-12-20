# ordinal-order-task Specification

## Purpose
帮助小学第一学段学习者在水果队列变化和数数方向变化的情境中，分别填写物品总数与指定物品的位置，并依据反馈订正。

## Requirements

### Requirement: 队列总数与位置

页面 SHALL 展示可变化的队列，依据指定方向分别核对总数和目标位置。

#### Scenario: 数数方向变化

- **WHEN** 学习者改变数数方向
- **THEN** 页面清除旧答案，并按新方向核对位置

#### Scenario: 模型加载失败

- **WHEN** 队列模型无法加载
- **THEN** 页面显示故障并禁止核对
