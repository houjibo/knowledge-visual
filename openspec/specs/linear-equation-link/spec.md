# linear-equation-link Specification

## Purpose
帮助学习者通过数对代入理解二元一次方程与直线的关系，核对方程形式及竖直直线的特殊情况，并通过订正练习检查理解。

## Requirements

### Requirement: 一次函数与二元一次方程的对应

系统 SHALL 允许学习者整理给定方程，核对解与非解，并判断竖直直线是否表示 y 是 x 的函数。

#### Scenario: 正确核对

- **WHEN** 学习者选择正确表达式、解、非解和唯一性判断
- **THEN** 系统解释方程解与直线上点的对应

#### Scenario: 切换或错误

- **WHEN** 学习者切换方程或提交错误判断
- **THEN** 系统清除旧判断或提供针对性反馈
