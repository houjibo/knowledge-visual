# middle-quadratic-range-extrema Specification

## Purpose
帮助初中学习者结合实际允许的闭区间，比较二次函数的顶点与端点，求出最大值、最小值及全部对应自变量，并检查范围变化带来的影响。

## Requirements

### Requirement: 范围内最值

页面 SHALL 提供开口向上和向下的情境，展示给定范围内的图像并核对最值和对应自变量。

#### Scenario: 顶点在范围外

- **WHEN** 顶点不在允许区间
- **THEN** 页面核对两端点的函数值及其自变量

### Requirement: 并列与修改

页面 SHALL 接受并列最值的全部自变量，条件变化后清除旧答案。

#### Scenario: 两端点等值

- **WHEN** 学习者只填其中一个并列端点
- **THEN** 页面提示补全并允许订正
