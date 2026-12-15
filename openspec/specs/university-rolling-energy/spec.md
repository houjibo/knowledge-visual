# university-rolling-energy Specification

## Purpose
帮助大学物理学习者分解平面刚体的平动与转动动能，比较关于质心和瞬时接触点的角动量，并判断接触处运动方向。

## Requirements

### Requirement: 动能与角动量

页面 SHALL 提供圆柱和圆环的参数任务，核对总动能及关于质心和瞬时接触点的角动量。

#### Scenario: 无滑动滚动

- **WHEN** 学习者选择无滑动
- **THEN** 页面使用 V = Rω 并核对接触处瞬时静止

### Requirement: 独立速度

页面 SHALL 允许独立设置轮心速度，依据 V − Rω 判断接触处运动方向。

#### Scenario: 修改运动条件

- **WHEN** 学习者修改形状或速度
- **THEN** 页面撤销旧结果并允许重新核对
