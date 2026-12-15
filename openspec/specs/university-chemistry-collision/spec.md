# university-chemistry-collision Specification

## Purpose
帮助大学化学学习者通过固定的碰撞记录判断能量与取向条件，解释取向不合适的反例，理解简化阈值和实际反应速率的适用边界，并通过订正检查判断。

## Requirements

### Requirement: 判断碰撞条件

页面 SHALL 同时展示各次碰撞的能量和取向，并允许学习者选择满足示意阈值与取向条件的记录。

#### Scenario: 修改阈值

- **WHEN** 学习者改变示意阈值
- **THEN** 图示更新阈值位置并清除旧判断

### Requirement: 解释取向反例

页面 SHALL 要求学习者解释能量足够但取向不合适的记录。

#### Scenario: 订正判断

- **WHEN** 学习者选择取向不合适的记录
- **THEN** 页面提示核对能量与取向并允许重新提交
