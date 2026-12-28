# university-derivative-canvas-accessibility Specification

## Purpose
规定大学导数与微分页 Canvas 图表的可访问名称和动态文字说明，覆盖定义、推导、高阶导数、微分与练习模式，并保持可见布局稳定。

## Requirements

### Requirement: 导数与微分图表文字替代

系统 MUST 为导数与微分页的 Canvas 图表提供图像名称和活动模式对应的文字说明。

#### Scenario: 浏览定义和微分图表

- **WHEN** 用户查看导数定义或微分模式
- **THEN** 说明包含曲线关系、当前参数及割线斜率或增量近似

#### Scenario: 浏览公式推导或高阶导数

- **WHEN** 用户切换推导步骤、函数或导数曲线
- **THEN** 说明包含当前公式/步骤或已显示的曲线及当前导数读数

#### Scenario: 进入练习模式

- **WHEN** 用户进入练习模式
- **THEN** 说明指出 Canvas 的装饰用途及题目和答案控件所在位置

### Requirement: 导数与微分说明保持可见布局稳定

系统 MUST 将图表说明通过描述关联提供给辅助技术，而不增加可见页面文字和高度。

#### Scenario: 读取 Canvas 图表

- **WHEN** 用户通过辅助技术读取 Canvas
- **THEN** 浏览器提供图像名称和关联说明

#### Scenario: 动画重绘

- **WHEN** 导数定义图表连续重绘且参数未变化
- **THEN** 系统不重复改写相同说明
