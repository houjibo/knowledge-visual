# university-ode-interactive-controls Specification

## Purpose

让常微分方程学习者能先调整参数、观察解的变化，再按需展开概念说明；保证主题导航、模型控件、测验与画布均可由键盘访问，并兼容窄屏。

## ADDED Requirements

### Requirement: 主题标签可由键盘切换
六个主题 MUST 使用具名标签页语义并关联当前面板。方向键 MUST 切换相邻主题，Home/End MUST 到达首尾主题。只有当前主题内容可见。

#### Scenario: 键盘探索主题
- **WHEN** 学习者在主题标签按方向键、Home 或 End
- **THEN** 当前状态、面板内容和焦点同步变化

### Requirement: 实验选项和参数具有可访问状态
方向场模型、数值方法与应用模型 MUST 使用键盘可操作的原生按钮，并向辅助技术公开当前选择。六个范围控件 MUST 有关联名称和随值变化的说明。

#### Scenario: 调整 ODE 参数
- **WHEN** 学习者用方向键调整一个滑杆
- **THEN** 当前值、可见读数、画布结果和播报文本同步更新

### Requirement: 学习模式先提供短任务
概念、方向场、数值法、相平面和应用模式 MUST 在主要控件前提供简短任务。公式与原理说明 MUST 默认收起，并能以键盘展开。

#### Scenario: 展开模式说明
- **WHEN** 学习者激活说明摘要
- **THEN** 对应说明展开，现有模型控制仍可用

### Requirement: Canvas 描述当前演示
Canvas MUST 提供简洁的可访问名称，并在主题、方法或参数变化后更新摘要。

#### Scenario: 切换数值方法
- **WHEN** 学习者选择另一数值方法
- **THEN** 画布摘要和可见精度阶数均对应所选方法

### Requirement: 测验保留每题首答
每道测验 MUST 使用键盘按钮并提供可播报反馈。切换主题或回看问题 MUST 保留首次选项和反馈，重复选择 MUST NOT 增加分数。不同题目中至少两题首次答对时继续记录原进度键 `ode`。

#### Scenario: 回看错题
- **WHEN** 学习者答错后切换到别的主题再返回测验
- **THEN** 原答案和反馈保持，分数不增加

#### Scenario: 达到完成阈值
- **WHEN** 学习者在两道不同题目上首次答对
- **THEN** 系统按既有方式记录 `ode` 完成

### Requirement: 320px 页面可操作
在 320 CSS 像素视口下，页面 MUST 无横向溢出，可见按钮和说明摘要 MUST 至少 44 CSS 像素高。

#### Scenario: 窄屏操作
- **WHEN** 学习者用 320px 宽视口切换六个主题
- **THEN** 页面没有横向滚动，当前主题可见控件可触达
