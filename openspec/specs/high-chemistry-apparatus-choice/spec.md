# high-chemistry-apparatus-choice Specification

## Purpose
帮助高中化学学习者依据反应物状态、反应条件和气体性质自主选择制取与收集装置，解释方案依据并通过模拟示意图核对装置关系。

## Requirements

### Requirement: 制取装置选择

页面 SHALL 提供不同反应条件的模拟任务，要求选择发生装置、收集装置和理由。

#### Scenario: 方案正确

- **WHEN** 三项选择均符合反应条件和收集目的
- **THEN** 页面展示解释与装置关系示意图

#### Scenario: 修改方案

- **WHEN** 学习者修改已核对的选择
- **THEN** 页面撤销完成状态并隐藏示意图

### Requirement: 任务状态

页面 SHALL 在本次页面使用期间保留各任务的作答状态，并反馈已完成数量。

#### Scenario: 切换任务

- **WHEN** 学习者切换任务后返回
- **THEN** 页面恢复该任务的选择和核对状态
