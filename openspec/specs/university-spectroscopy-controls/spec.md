# university-spectroscopy-controls Specification

## Purpose
TBD - created by archiving change university-spectroscopy-interactive-controls. Update Purpose after archive.

## Requirements

### Requirement: 大学波谱分析导航提供具名键盘按钮
波谱分析页的四个页面入口、IR/NMR/MS 模式和分子选择 SHALL 使用具名原生按钮。每组 SHALL 通过 `aria-pressed` 暴露当前选择。选择 SHALL 更新相应面板或绘图，并保留触发按钮焦点。

#### Scenario: 键盘切换页面入口
- **WHEN** 学习者使用 Enter 或空格选择 NMR、MS 或结构鉴定练习入口
- **THEN** 相应面板显示，所选入口暴露按下状态，焦点留在触发按钮

#### Scenario: 键盘选择光谱和样品
- **WHEN** 学习者在 IR、NMR 或 MS 组中选择模式或分子
- **THEN** 对应画布或说明更新，该组只将当前选择暴露为按下状态

### Requirement: 大学波谱分析参数滑块具有关联标签和同步单位
六个光谱范围控件 SHALL 与对应可见中文参数标签建立程序化关联。控件 SHALL 以 `aria-valuetext` 呈现当前参数语义与单位，调整时同步可见值和绘图。

#### Scenario: 键盘调整光谱参数
- **WHEN** 学习者聚焦 IR、NMR 或 MS 参数滑块并使用方向键
- **THEN** 辅助技术可读出参数名称与当前单位或计数，数值、画布和绘图同步更新，焦点保留在滑块

#### Scenario: 窄屏操作波谱导航
- **WHEN** 学习者在 320px 视口使用页面入口、模式、样品或范围控件
- **THEN** 控件可见且可操作，页面没有横向溢出
