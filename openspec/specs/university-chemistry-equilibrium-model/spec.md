# university-chemistry-equilibrium-model Specification

## Purpose

本能力通过恒容理想一级可逆反应模型展示浓度与正逆速率的关系，帮助大学化学学习者比较反应商和平衡常数并判断净反应方向。

## Requirements

### Requirement: 一致的可逆反应模型

页面 SHALL 明示 A ⇌ C 的理想一级反应假设，并用同一组参数计算 K、浓度和正逆速率。

#### Scenario: 改变条件

- **WHEN** 学习者调整温度、标准焓变或初始组成
- **THEN** 图线与读数使用一致的模型，平衡时正逆速率相等

### Requirement: 判断反应方向

页面 SHALL 允许学习者比较初始 Q 和 K，选择净反应方向并订正。

#### Scenario: 比较初始组成

- **WHEN** 学习者提交方向判断
- **THEN** 页面说明 Q 与 K 的关系，并允许修改参数后重新判断
