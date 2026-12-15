# university-rolling-kinematics Specification

## Purpose
帮助大学物理学习者在静止水平地面上比较轮子平动与转动，判断无滑动条件和接触处轮缘点的瞬时速度，并通过时间控制与参数调整比较滑动方向。

## Requirements

### Requirement: 比较平动和转动

页面 SHALL 提供无滑动与独立设置平动速度两种模式，显示位移、弧长及轮缘速度。

#### Scenario: 无滑动滚动

- **WHEN** 学习者选择无滑动模式
- **THEN** 页面按 V = Rω 计算轮心速度，接触处水平速度为零

### Requirement: 判断接触方向

页面 SHALL 根据 V − Rω 核对接触处轮缘点相对地面的方向。

#### Scenario: 独立速度

- **WHEN** 学习者设置平动速度并选择方向
- **THEN** 页面反馈向左、向右或瞬时静止的判断依据

### Requirement: 控制观察时间

页面 SHALL 支持播放、暂停、归零和手动调整时间。

#### Scenario: 离开页签

- **WHEN** 学习者切换到其他页签
- **THEN** 页面停止播放并保留当前时间
