# university-vibration-wave-interactive-learning Specification

## Purpose
让大学振动与波学习者通过简短观察任务和可操作控件探索五个主题，清楚读取参数与图表状态；动画仅服务于当前主题并尊重减少动态效果偏好，同时保持原有物理模型和学习进度条件。

## Requirements

### Requirement: 五个振动与波主题提供语义页签

页面 SHALL 使用一个具名 tablist 包含五个主题。活动 tab 与 tabpanel SHALL 关联，方向键 SHALL 循环切换主题，Home 和 End SHALL 切到首尾主题。键盘切换后焦点与活动面板 SHALL 同步。访问全部五个主题 SHALL 保持现有 vibration-wave 完成进度行为。

#### Scenario: 键盘导航主题

- **WHEN** 学习者使用方向键、Home 或 End 操作主题页签
- **THEN** 活动主题、页签状态、可见面板和键盘焦点 SHALL 同步更新

### Requirement: 先观察和操作，再展开原理

每个主题 SHALL 先呈现一句简短可执行的观察任务，解释 SHALL 默认折叠且可由键盘展开。范围控件 SHALL 有关联的可见标签、同步值和单位。关键读数 SHALL 以文本摘要暴露，Canvas SHALL 有描述性替代文本。

#### Scenario: 调节物理量

- **WHEN** 学习者改变任一参数或状态按钮
- **THEN** 当前值、文字摘要、按钮状态与 Canvas SHALL 表示同一组参数

### Requirement: 控制活动主题动画和减少动态效果

页面 SHALL 只持续绘制当前活动主题。隐藏主题 SHALL 在当前帧结束后停止调度。系统减少动态效果偏好启用时 SHALL 不运行连续帧循环，但参数输入 SHALL 仍触发静态重绘。

#### Scenario: 切换主题停止隐藏动画

- **WHEN** 学习者离开一个持续动画主题
- **THEN** 隐藏主题 SHALL 停止请求新帧，活动主题 SHALL 继续更新

#### Scenario: 减少动态效果

- **WHEN** 系统启用减少动态效果且学习者更改参数
- **THEN** 页面 SHALL 仅重绘当前状态，不启动连续动画

### Requirement: 移动画布可读且页面不横向溢出

320px 和 390px 下所有控件 SHALL 保持可触控尺寸，操作面板 SHALL 位于画布之前。需要横向查看的 Canvas SHALL 在可聚焦的内部滚动区域内呈现，页面文档 SHALL 不产生横向溢出。桌面布局 SHALL 保持完整的图表可见。

#### Scenario: 窄屏查看图表

- **WHEN** 学习者在 320px 窗口打开任一主题
- **THEN** 学习者 SHALL 能操作控件并在内部区域平移查看 Canvas，页面整体 SHALL 保持在视口宽度内
