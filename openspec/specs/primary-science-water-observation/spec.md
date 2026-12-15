# primary-science-water-observation Specification

## Purpose
帮助小学学习者根据水样图示和教师提供的记录描述颜色、状态与气味，比较初次和订正记录，理解真实观察的边界。

## Requirements

### Requirement: 记录水样

页面 SHALL 提供两份虚构水样图示和教师气味记录，核对学习者对颜色、状态与气味的描述。

#### Scenario: 订正记录

- **WHEN** 学习者提交完整但有误的记录
- **THEN** 页面保留初次记录并提示核对具体项目

### Requirement: 比较观察

页面 SHALL 在记录与资料一致后允许比较两个样品，并保留气味未记录的情况。

#### Scenario: 比较样品

- **WHEN** 学习者比较状态、颜色和气味记录
- **THEN** 页面反馈判断依据并允许订正
