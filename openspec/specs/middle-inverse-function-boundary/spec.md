# middle-inverse-function-boundary Specification

## Purpose

Help students distinguish a zero coefficient from a zero denominator, connect an allowed point to its signed coordinate product and unsigned rectangle area, and read the same function using a keyboard or a pointer.

## Requirements

### Requirement: 区分系数为零与横坐标为零

页面 SHALL 表达 y = k/x 的定义域，允许在原有整数系数范围比较正、负及零，并使坐标图、公式和性质共同反映当前参数。

#### Scenario: 从非零系数调为零
- **WHEN** 学生从任意非零系数调到 k = 0
- **THEN** 公式和性质说明非零 x 对应 y = 0，图上显示 x 轴并在原点留空，清除先前双曲线的性质

#### Scenario: 恢复非零系数
- **WHEN** 学生选择正或负的非零系数
- **THEN** 两支曲线出现在相应象限，公式和每一支的增减性与当前系数一致

### Requirement: 用同一系数验证点和矩形

面积视图 SHALL 使用图像探索中选定的系数，允许用键盘和按实际画幅换算的指针选择横坐标。两个坐标轴的单位长度 SHALL 相等，320 CSS 像素视口能看到完整画布与读数。

#### Scenario: 比较曲线上不同的点
- **WHEN** 学生选取一个非零横坐标并切换系数、视图或点
- **THEN** 点的纵坐标等于 k/x，乘积为 k，面积为 |k|，零系数时明确高度为零

#### Scenario: 选择原点的横坐标
- **WHEN** 学生选择 x = 0
- **THEN** 页面提示分母为零，清除点、矩形及其数值，重新选择非零横坐标后按保留的系数恢复
