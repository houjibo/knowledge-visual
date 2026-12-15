# primary-math-operation-check Specification

## Purpose
帮助小学第一学段学习者从生活情境选择四则运算，独立填写计算结果与逆运算验算，并通过数量图核对数量关系。

## Requirements

### Requirement: 运算选择与验算

页面 SHALL 提供四种运算的情境，要求学习者选择运算、填写结果和逆运算算式，并按错误类型反馈。

#### Scenario: 修改答案

- **WHEN** 学习者修改已核对的答案
- **THEN** 页面撤销进入下一题的许可，等待重新检查

### Requirement: 完成记录

页面 SHALL 在八题全部核对正确后尝试保存学习进度，并在保存失败时允许重试。

#### Scenario: 存储失败

- **WHEN** 本机存储写入失败
- **THEN** 页面保留完成结果并提供重试
