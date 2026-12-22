# university-derivative-definition-interaction Specification

## Purpose
本规格规范大学导数页定义模式的初始数值、函数和动画控制、连续参数探索及说明内容；定义模式必须从当前切点状态计算有限读数，交互不得在连续操作中丢失焦点。

## ADDED Requirements

### Requirement: 导数定义模式支持连续探索
大学导数页 SHALL 从当前学习状态计算切点、切线斜率和割线读数；函数选择和动画控制 SHALL 以可聚焦原生按钮呈现并同步选择状态；调整参数 SHALL 更新读数和画布，同时保持正在操作的控件稳定；解释内容 SHALL 可按需展开。

#### Scenario: 打开默认函数
- **WHEN** 学习者打开导数定义模式
- **THEN** 切点、函数值、斜率、割线斜率和误差显示有限数值

#### Scenario: 连续调整参数
- **WHEN** 学习者通过滑块连续调整切点或增量
- **THEN** 读数和画布更新，滑块节点与键盘焦点保持稳定

#### Scenario: 播放动画
- **WHEN** 学习者启动割线趋近动画
- **THEN** 画布持续更新，面板控件不因动画帧重建

#### Scenario: 需要概念说明
- **WHEN** 学习者主动展开导数定义说明
- **THEN** 页面展示完整解释，初始状态保持收起
