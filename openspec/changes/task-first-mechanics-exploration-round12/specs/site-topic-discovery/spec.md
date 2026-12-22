## MODIFIED Requirements

### Requirement: 首页任务搜索和直达
首页任务目录 SHALL 支持按名称或别名查找已登记的互动任务，并提供可直达目标内容的链接。大学力学任务目录新增“运动反向挑战”及其相关搜索别名，学习者进入后可见挑战目标。

#### Scenario: 查找大学运动反向挑战
- **WHEN** 学习者在首页搜索“运动反向挑战”或“反向侦探”
- **THEN** 首页显示大学力学任务结果并标识为学习任务
- **AND** 选择结果后打开 `physics/uni/mechanics.html#kin-reversal-mission`
- **AND** 目标挑战可见且未自动提交答案
