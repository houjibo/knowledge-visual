# middle-square-cube-roots-concept-hints Specification

## Purpose
规范初中平方与立方开方页面的概念提示展示方式，让学习者先操作边长模型和挑战，再按需查看完整说明，同时保持模型边界、挑战完成条件与本地学习进度行为一致。

## Requirements

### Requirement: 概念说明可按需查看
页面 SHALL 保留根号、平方根、算术平方根与立方根的完整概念说明，并将其放在默认折叠的原生 disclosure 中。摘要 SHALL 可通过键盘操作，展开内容 SHALL 保持可读。

#### Scenario: 键盘展开概念说明
- **WHEN** 学习者聚焦概念摘要并按 Enter 或 Space
- **THEN** 概念说明在页面中展开或收起
- **AND** 320px 视口下页面没有根级横向溢出

#### Scenario: 提示折叠时继续完成挑战
- **WHEN** 学习者保持概念说明折叠并完成一项平方根预测、理由选择和计算器验算
- **THEN** 现有挑战反馈正常显示
- **AND** 既有任务进度按原条件更新

### Requirement: 原有模型与完成状态不变
新增 disclosure SHALL 不改变边长模型、平方根与立方根题目、负数边界、六类任务完成门槛及学习进度存储行为。

#### Scenario: 完成门槛与恢复行为保留
- **WHEN** 学习者使用原页面路径完成题目或遇到本机存储失败
- **THEN** 页面继续按原六类任务门槛记录完成状态
- **AND** 保留现有失败反馈和重试行为
