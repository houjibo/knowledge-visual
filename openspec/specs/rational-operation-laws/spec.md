# rational-operation-laws Specification

## Purpose
帮助学习者在给定的有理数算式中选择保持原值的简便改写，分别说明所用运算律并计算结果，通过减法分组反例检查括号和符号。

## Requirements

### Requirement: 有理数运算律练习

页面 SHALL 分别核对改写、运算律和计算结果，并提供订正反馈。

#### Scenario: 改写改变原值

- **WHEN** 学习者选择改变原式值的改写并提交
- **THEN** 页面提示检查符号和括号

#### Scenario: 切换算式

- **WHEN** 学习者选择另一道算式
- **THEN** 页面清除旧答案并展示新算式

#### Scenario: 模型加载失败

- **WHEN** 运算模型无法加载
- **THEN** 页面显示故障并禁止提交
