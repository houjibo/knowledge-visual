# high-motion-safety Specification

## Purpose
帮助高中学习者在虚构运动模型中比较反应距离、制动距离与可用距离，选择有依据的安全计划并理解实际条件的限制。

## Requirements

### Requirement: 比较距离与计划

页面 SHALL 提供不同距离和初速度，核对学习者的计划及判断依据。

#### Scenario: 模型没有正余量

- **WHEN** 总停止距离大于或等于可用距离
- **THEN** 页面要求先调整计划并重新核查

### Requirement: 解释模型边界

页面 SHALL 在正确核对后显示反应距离、制动距离、总距离和剩余距离，并提醒核查实际条件。

#### Scenario: 修改条件

- **WHEN** 学习者改变距离或速度
- **THEN** 页面清除旧结论并允许再次核对
