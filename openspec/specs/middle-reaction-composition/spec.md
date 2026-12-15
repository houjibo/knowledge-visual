# middle-reaction-composition Specification

## Purpose
帮助初中学习者在两种固定反应情境中根据反应物的元素原子数和给定产物系数推断化学式，核对元素守恒的依据及单一产物假设下的推断边界。

## Requirements

### Requirement: 推断产物组成

页面 SHALL 提供两种固定反应，要求学习者计算每个产物中的原子数并选择化学式。

#### Scenario: 核对原子数

- **WHEN** 学习者提交原子数、化学式和依据
- **THEN** 页面检查各项并提示需要订正的步骤

### Requirement: 保留反应草稿

页面 SHALL 在切换反应时保留输入，允许重做当前反应。

#### Scenario: 修改已核对的输入

- **WHEN** 学习者修改答案
- **THEN** 页面隐藏旧结果并允许再次核对
