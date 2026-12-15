# high-chemistry-inquiry-design Specification

## Purpose
帮助高中化学学习者根据模拟记录比较控制条件，依据物质性质和回收目标选择分离方法，并说明选择依据与结论的适用范围。

## Requirements

### Requirement: 变量控制

页面 SHALL 允许学习者选择比较组、保持相同的条件，并依据模拟记录判断结论。

#### Scenario: 比较组含有干扰变量

- **WHEN** 学习者选择同时改变多个条件的比较组
- **THEN** 页面提示订正并允许重新核对

### Requirement: 分离方法

页面 SHALL 根据回收盐或水的目标核对分离方法及其依据。

#### Scenario: 回收溶解的食盐

- **WHEN** 学习者选择普通过滤直接除去溶解的盐
- **THEN** 页面提示订正并在正确后解释过滤与蒸发结晶的作用
