# university-spectroscopy-canvas-accessibility Specification

## Purpose
规定大学波谱分析页面 IR、NMR、MS 和综合练习 Canvas 的可访问名称与动态文字说明，说明当前样品、模式、关键参数和练习线索。

## Requirements

### Requirement: 波谱分析画布文字替代

系统 MUST 为红外、核磁共振、质谱和综合鉴定练习图提供可访问名称和当前状态对应的文字说明。

#### Scenario: 调整样品或光谱参数

- **WHEN** 用户更换样品、模式或光谱参数
- **THEN** 相应画布说明同步提供主要峰位、信号、参数或模型读数

#### Scenario: 识别红外吸收峰

- **WHEN** 用户在官能团识别模式点选红外谱峰
- **THEN** 红外画布说明包含当前波数和识别反馈

#### Scenario: 读取综合鉴定练习

- **WHEN** 用户查看一题的综合谱图线索
- **THEN** 画布说明包含 IR、NMR、MS 题面线索和答案控件位置，不揭示正确答案

### Requirement: 波谱分析说明保持可见布局稳定

系统 MUST 将画布说明关联到无障碍树，同时保持页面可见阅读量和高度不变。

#### Scenario: 连续绘制

- **WHEN** 动画重复绘制且说明内容没有变化
- **THEN** 系统不重复写入相同的说明内容
