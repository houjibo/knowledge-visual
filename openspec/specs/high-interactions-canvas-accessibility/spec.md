# high-interactions-canvas-accessibility Specification

## Purpose
规定高中相互作用页面 Canvas 力图的可访问名称和动态文字说明，使辅助技术能够读取当前模式、图示关系与参数结果，同时不增加可见阅读量。

## Requirements

### Requirement: 相互作用画布文字替代

系统 MUST 为当前相互作用模式的 Canvas 图示提供与活动模式标题关联的图像名称及文字描述。

#### Scenario: 进入任一学习模式

- **WHEN** 用户进入力的分类、合成、分解或平衡模式
- **THEN** 画布说明包含当前图示关系和可见的关键数值

#### Scenario: 调整模式参数

- **WHEN** 用户用键盘或指针调整滑杆
- **THEN** 画布说明更新为当前角度、力值、分力或平衡结果

#### Scenario: 更换图示类型

- **WHEN** 用户选择另一种力类型或分解方式
- **THEN** 画布说明反映新选择

#### Scenario: 进入练习模式

- **WHEN** 用户进入练习模式
- **THEN** 画布说明指出装饰图与题目、答案控件所在位置

### Requirement: 画布说明不增加可见阅读量

系统 MUST 将画布文字说明保留在无障碍树中，同时避免给页面增加可见文字和高度。

#### Scenario: 访问视觉隐藏说明

- **WHEN** 用户通过辅助技术读取画布
- **THEN** 画布通过 `aria-describedby` 提供视觉隐藏的说明

#### Scenario: 动画连续绘制

- **WHEN** 动画绘制期间画布说明内容未变化
- **THEN** 系统不重复改写相同说明
