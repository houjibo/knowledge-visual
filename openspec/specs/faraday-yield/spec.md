# faraday-yield Specification

## Purpose
帮助大学化学学习者依据恒定电流、时间及铜沉积电流效率计算电量与沉积质量，并区分理论质量和给定效率下的质量。

## Requirements

### Requirement: 铜沉积质量预测

页面 SHALL 分别核对电量和铜沉积质量，并显示电子物质的量与理论质量。

#### Scenario: 给定电流效率

- **WHEN** 学习者改变电流、时间或铜沉积电流效率
- **THEN** 页面清除旧答案，依据当前情境重新核对

#### Scenario: 模型加载失败

- **WHEN** 计算模型无法加载
- **THEN** 页面说明故障并禁用核对
