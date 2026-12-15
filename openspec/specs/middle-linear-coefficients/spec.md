# middle-linear-coefficients Specification

## Purpose
帮助初中学习者从两个情境的已知点确定一次函数系数，预测新值并解释自变量范围，核对限定范围内的图像，并在切换情境和订正答案时保留各自的学习草稿。

## Requirements

### Requirement: 从条件确定系数

页面 SHALL 提供两个不同横坐标的已知点，要求学习者填写变化率和截距。

#### Scenario: 订正系数

- **WHEN** 学习者提交错误或缺失的系数
- **THEN** 页面提示核对相应步骤并保留输入

### Requirement: 预测与范围

页面 SHALL 核对预测值和题设范围，成功后显示计算过程、已知点和预测点。

#### Scenario: 限定情境

- **WHEN** 学习者提交相符的系数、预测值和范围
- **THEN** 页面展示限定范围内的直线和计算依据

### Requirement: 保留情境草稿

页面 SHALL 在切换情境时保留各自输入，允许重做当前情境。

#### Scenario: 修改答案

- **WHEN** 学习者修改已核对的输入
- **THEN** 页面隐藏旧结果并允许重新核对
