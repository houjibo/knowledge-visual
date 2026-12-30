# university-em-induction-interactions Specification

## Purpose
规定大学电磁感应页的键盘主题导航、短预测任务、实验控件和动画状态、首答测验及窄屏任务优先布局，并保持既有学习进度键与达标条件。

## Requirements

### Requirement: 电磁感应主题和方程可键盘操作
The page SHALL expose its four topics as associated semantic tabs and Maxwell equations as keyboard-operable buttons with a single selected state.

#### Scenario: 用户通过键盘选择主题和方程
- **WHEN** 用户用方向键或 Home/End 移动主题页签，并按 Enter 或 Space 选择方程
- **THEN** 当前主题与面板关联，选中方程状态和说明同步更新

### Requirement: 实验先预测再观察
The Faraday and eddy-current experiences SHALL present a short retryable prediction before their long explanation and expose the controls that change the model.

#### Scenario: 用户回答法拉第或涡流预测
- **WHEN** 用户选择一个错误选项
- **THEN** 页面给出简短线索并允许重试
- **WHEN** 用户选择正确选项
- **THEN** 页面呈现简短解释并标记该预测完成

### Requirement: 实验控件和画布状态可访问
The page SHALL provide labels and readable values for each slider, a keyboard-operable magnet-position alternative to dragging, and concise dynamic names for the Canvas models.

#### Scenario: 用户更改磁铁位置或实验参数
- **WHEN** 用户使用键盘、触控或指针更改位置、速度、匝数、频率或自感系数
- **THEN** 相应模型、可见读数和辅助技术摘要同步更新

### Requirement: 动画状态随主题切换清理
The Faraday and Maxwell animation controls SHALL expose their current state and stop when the learner leaves the corresponding topic.

#### Scenario: 用户离开正在播放的实验主题
- **WHEN** 用户从磁铁自动运动或 Maxwell 方程动画切换到另一个主题
- **THEN** 动画停止，按钮恢复可再次播放的文本和未按下状态

### Requirement: 测验以首答完成单轮
The quiz SHALL contain eight questions per round, lock each question after its first response, prevent advancing before answering, and preserve the `em-induction` completion key with a 7/8 first-answer threshold.

#### Scenario: 用户在一轮内完成测验
- **WHEN** 用户答完第八题
- **THEN** 页面显示本轮首答分数，只有 7/8 或 8/8 标记原进度键，且分数不会自动累积进后续挑战

### Requirement: 移动首屏优先呈现操作
At 320px width the page SHALL place the short task and its controls before the associated Canvas and avoid horizontal overflow or fixed-navigation overlap.

#### Scenario: 用户在 320px 屏幕打开电磁感应页
- **WHEN** 页面加载并显示第一个主题
- **THEN** 用户先看到任务与可操作控件，页头避开导航，根页面不横向溢出
