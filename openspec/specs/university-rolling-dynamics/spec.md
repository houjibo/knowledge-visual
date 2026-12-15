# university-rolling-dynamics Specification

## Purpose
帮助大学物理学习者通过平动和转动方程分析斜面滚动，比较所需静摩擦与最大静摩擦，判断无滑动条件并核对加速度。

## Requirements

### Requirement: 滚动受力预测

页面 SHALL 提供圆柱和圆环的斜面任务，允许选择摩擦方向并判断静摩擦是否足够。

#### Scenario: 静摩擦不足

- **WHEN** 所需摩擦大于最大静摩擦
- **THEN** 页面说明无滑动条件不成立，并保留滑动动力学的条件边界

### Requirement: 方程与结果

页面 SHALL 在无滑动条件成立时显示质心和角加速度，并提供方程说明。

#### Scenario: 修改形状或斜面

- **WHEN** 学习者修改任务条件
- **THEN** 页面撤销旧预测结果并允许重新核对
