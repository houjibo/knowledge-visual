# linear-graph Specification

## Purpose
TBD - created by archiving change middle-linear-graph. Update Purpose after archive.

## Requirements

### Requirement: 一次函数描点与性质练习

系统 SHALL 允许学习者从关系式选择两个不同横坐标的点，判断变化方向及正比例关系。

#### Scenario: 正确描点

- **WHEN** 两点满足关系式且性质判断正确
- **THEN** 系统显示直线并解释斜率与截距

#### Scenario: 错误或缺失

- **WHEN** 坐标缺失、横坐标相同或性质判断错误
- **THEN** 系统给出可订正的反馈

#### Scenario: 切换关系式

- **WHEN** 学习者选择另一关系式
- **THEN** 系统清除旧点和旧反馈
