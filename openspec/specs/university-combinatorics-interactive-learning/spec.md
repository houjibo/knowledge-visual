# university-combinatorics-interactive-learning Specification

## Purpose
让大学数学学习者通过可操作的组合数学探索和主动练习掌握排列、杨辉三角、鸽巢与容斥，并减少首次进入时的长段文字。

## Requirements

### Requirement: 五种模式具备页签语义

组合数学页面 SHALL 以一个具名页签列表包含排列组合、二项式定理、鸽巢原理、容斥原理和互动练习。每个按钮 SHALL 暴露 `tab` 角色、唯一停靠焦点和当前选择。方向键 SHALL 在五种模式间循环，Home 与 End SHALL 移到首尾。当前面板 SHALL 通过 `aria-labelledby` 关联活动页签。

#### Scenario: 键盘切换模式

- **WHEN** 学习者用方向键、Home 或 End 移动页签
- **THEN** 焦点和选中模式同步移动，面板标签同步更新

### Requirement: 先操作，再按需阅读

每个探索模式 SHALL 首先提供一句简短、可执行的任务。定义、性质和应用解释 SHALL 使用默认折叠且可键盘操作的原生 disclosure。可见控件 SHALL 有明确标签、当前值与足够触控尺寸。移动端面板 SHALL 在画布前显示，桌面端 SHALL 保持画布与面板并列。

#### Scenario: 展开说明

- **WHEN** 学习者进入探索模式并聚焦解释标题
- **THEN** 先看到操作目标，解释默认收起，并能通过键盘展开

### Requirement: 计算与画布反馈保持一致

排列/组合、杨辉三角、鸽巢和容斥的输入 SHALL 更新数值结果和画布摘要。范围值 SHALL 被限制在数学有效区间。减少动态效果偏好开启时，页面 SHALL 不运行连续动画循环，鸽巢分配 SHALL 以单次状态更新完成。

#### Scenario: 更改计算参数

- **WHEN** 学习者改变 n、k、集合大小或交集
- **THEN** 控件读数、公式结果和画布描述 SHALL 反映同一状态

#### Scenario: 减少动态效果

- **WHEN** 系统启用减少动态效果并触发鸽巢分配
- **THEN** 页面立即显示完整分配统计，不启动持续帧循环

### Requirement: 练习由学习者控制并按首答计分

练习 SHALL 用原生按钮提供四个选项、上一题、下一题、重新答题和查看结果。题目首答与解释 SHALL 在切换模式时保留，自动计时 SHALL 不改变题目。查看结果前 SHALL 不显示完成成绩。八题均有首答且至少六题首答正确，并由学习者查看结果后 SHALL 写入现有 `combinatorics` 完成键。

#### Scenario: 切换模式并返回练习

- **WHEN** 学习者提交答案并切换到另一学习模式再返回
- **THEN** 当前题目、首答反馈和总计数 SHALL 保持

#### Scenario: 未查看结果

- **WHEN** 学习者完成八题但尚未选择“查看结果”
- **THEN** 完成键 SHALL 保持未完成

#### Scenario: 未完成八题

- **WHEN** 少于八题已作答且学习者选择“查看结果”
- **THEN** 系统 SHALL 显示未完成题数且保持未完成状态

#### Scenario: 未达到正确题数

- **WHEN** 学习者答对少于六题后查看结果
- **THEN** 系统 SHALL 显示未通过且不标记完成

#### Scenario: 达到完成门槛

- **WHEN** 八题首答均已作出、至少六题首答正确且学习者选择“查看结果”
- **THEN** 系统 SHALL 标记该主题完成
